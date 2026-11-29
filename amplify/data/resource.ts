import { type ClientSchema, a, defineData } from '@aws-amplify/backend';

// GraphQL API (AWS AppSync + DynamoDB). Each saved stock belongs to the signed-in user who added it.
const schema = a.schema({
  MyStock: a
    .model({
      ticker: a.string().required(),
    })
    .authorization((allow) => [allow.owner()]),

  // Admin announcement: only the Admins group can post or remove it, every signed-in user can read it
  Announcement: a
    .model({
      message: a.string().required(),
    })
    .authorization((allow) => [allow.groups(['Admins']), allow.authenticated().to(['read'])]),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: { defaultAuthorizationMode: 'userPool' },
});
