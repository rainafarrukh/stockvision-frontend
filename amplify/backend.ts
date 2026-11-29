import { defineBackend } from '@aws-amplify/backend';
import { Duration, Stack } from 'aws-cdk-lib';
import {
  AuthorizationType,
  CognitoUserPoolsAuthorizer,
  Cors,
  LambdaIntegration,
  ResponseType,
  RestApi,
} from 'aws-cdk-lib/aws-apigateway';
import { Alarm, ComparisonOperator, TreatMissingData } from 'aws-cdk-lib/aws-cloudwatch';
import { Policy, PolicyStatement } from 'aws-cdk-lib/aws-iam';
import { auth } from './auth/resource';
import { storage } from './storage/resource';
import { data } from './data/resource';
import { stockApi } from './functions/stock-api/resource';

const backend = defineBackend({
  auth,
  storage,
  data,
  stockApi,
});

// Same rule the app already shows: at least 8 characters, no forced symbols or capitals
backend.auth.resources.cfnResources.cfnUserPool.policies = {
  passwordPolicy: {
    minimumLength: 8,
    requireLowercase: false,
    requireUppercase: false,
    requireNumbers: false,
    requireSymbols: false,
  },
};

// Signed-in users in a group (Users, Admins) get that group's IAM role, so the group roles
// also need access to the user's own profile picture folder (and nothing else)
const bucket = backend.storage.resources.bucket;
new Policy(Stack.of(bucket), 'GroupProfilePictureAccess', {
  roles: Object.values(backend.auth.resources.groups).map((g) => g.role),
  statements: [
    new PolicyStatement({
      actions: ['s3:GetObject', 's3:PutObject', 's3:DeleteObject'],
      resources: [bucket.arnForObjects('profile-pictures/${cognito-identity.amazonaws.com:sub}/*')],
    }),
  ],
});

// The Lambda reads the stock data files from the snapshot/ folder of the S3 bucket
const lambda = backend.stockApi.resources.lambda;
backend.stockApi.addEnvironment('SNAPSHOT_BUCKET', backend.storage.resources.bucket.bucketName);
backend.storage.resources.bucket.grantRead(lambda, 'snapshot/*');

// REST API (API Gateway). Every route needs a Cognito sign-in token.
const apiStack = backend.createStack('rest-api');
const api = new RestApi(apiStack, 'StockVisionRestApi', {
  restApiName: 'stockvision-rest-api',
  deployOptions: { stageName: 'prod' },
  defaultCorsPreflightOptions: {
    allowOrigins: Cors.ALL_ORIGINS,
    allowMethods: Cors.ALL_METHODS,
    allowHeaders: Cors.DEFAULT_HEADERS,
  },
});
const authorizer = new CognitoUserPoolsAuthorizer(apiStack, 'CognitoAuthorizer', {
  cognitoUserPools: [backend.auth.resources.userPool],
});
api.root.addProxy({ anyMethod: false }).addMethod('GET', new LambdaIntegration(lambda), {
  authorizationType: AuthorizationType.COGNITO,
  authorizer,
});
// Let the browser read the error when a request is refused (for example, no sign-in token)
api.addGatewayResponse('Default4xx', {
  type: ResponseType.DEFAULT_4XX,
  responseHeaders: { 'Access-Control-Allow-Origin': "'*'" },
});

// CloudWatch alarms
new Alarm(apiStack, 'RejectedRequestsAlarm', {
  alarmName: 'stockvision-api-rejected-requests',
  alarmDescription: '5 or more REST API requests refused (4XX, e.g. no sign-in token) in 5 minutes',
  metric: api.metricClientError({ period: Duration.minutes(5), statistic: 'Sum' }),
  threshold: 5,
  evaluationPeriods: 1,
  comparisonOperator: ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
  treatMissingData: TreatMissingData.NOT_BREACHING,
});
new Alarm(apiStack, 'LambdaErrorsAlarm', {
  alarmName: 'stockvision-api-lambda-errors',
  alarmDescription: 'The REST API Lambda failed at least once in 5 minutes',
  metric: lambda.metricErrors({ period: Duration.minutes(5), statistic: 'Sum' }),
  threshold: 1,
  evaluationPeriods: 1,
  comparisonOperator: ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
  treatMissingData: TreatMissingData.NOT_BREACHING,
});

// The frontend reads the API address from amplify_outputs.json
backend.addOutput({ custom: { restApiUrl: api.url } });
