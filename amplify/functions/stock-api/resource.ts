import { defineFunction } from '@aws-amplify/backend';

export const stockApi = defineFunction({
  name: 'stock-api',
  timeoutSeconds: 10,
});
