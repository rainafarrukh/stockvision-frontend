import { defineAuth, secret } from '@aws-amplify/backend';
import { postConfirmation } from './post-confirmation/resource';

const appUrls = ['http://localhost:3000/', 'https://main.d22gi1mtpmg1ke.amplifyapp.com/'];

export const auth = defineAuth({
  loginWith: {
    email: true,
    externalProviders: {
      google: {
        clientId: secret('GOOGLE_CLIENT_ID'),
        clientSecret: secret('GOOGLE_CLIENT_SECRET'),
        scopes: ['email', 'profile', 'openid'],
        attributeMapping: { email: 'email', fullname: 'name' },
      },
      callbackUrls: appUrls,
      logoutUrls: appUrls,
    },
  },
  groups: ['Users', 'Admins'],
  triggers: { postConfirmation },
  access: (allow) => [allow.resource(postConfirmation).to(['addUserToGroup'])],
});
