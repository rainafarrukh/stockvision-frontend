import { defineAuth, secret } from '@aws-amplify/backend';

const appUrls = ['http://localhost:3000/', 'https://main.d22gi1mtpmg1ke.amplifyapp.com/'];

export const auth = defineAuth({
  loginWith: {
    email: {
      verificationEmailSubject: 'Your StockVision code',
      verificationEmailBody: (createCode: () => string) =>
        `Your StockVision code is ${createCode()}. It expires in 1 hour.`,
    },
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
});
