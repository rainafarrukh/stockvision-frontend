import { defineFunction } from '@aws-amplify/backend';

// Lambda behind the REST API (API Gateway)
export const stockApi = defineFunction({
  name: 'stock-api',
  timeoutSeconds: 10,
});
