import type { PostConfirmationTriggerHandler } from 'aws-lambda';
import {
  CognitoIdentityProviderClient,
  AdminAddUserToGroupCommand,
} from '@aws-sdk/client-cognito-identity-provider';

const client = new CognitoIdentityProviderClient();

// Runs once after a new user confirms sign-up (or signs in with Google for the first time)
export const handler: PostConfirmationTriggerHandler = async (event) => {
  await client.send(
    new AdminAddUserToGroupCommand({
      GroupName: process.env.GROUP_NAME,
      Username: event.userName,
      UserPoolId: event.userPoolId,
    })
  );
  console.log(`Added ${event.userName} to ${process.env.GROUP_NAME}`);
  return event;
};
