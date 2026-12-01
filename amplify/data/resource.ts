import { type ClientSchema, a, defineData } from '@aws-amplify/backend';

// GraphQL API (AWS AppSync + DynamoDB). Each saved stock belongs to the signed-in user who added it.
const schema = a.schema({
  MyStock: a
    .model({
      ticker: a.string().required(),
    })
    .authorization((allow) => [allow.owner()]),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: { defaultAuthorizationMode: 'userPool' },
});
