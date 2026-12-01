import { defineStorage } from '@aws-amplify/backend';

// S3 bucket for the stock data the REST API serves (snapshot/ folder). Only the stock-api Lambda reads it.
// The name is kept from the cloud project so the existing bucket and its data stay in place.
export const storage = defineStorage({
  name: 'stockvisionPictures',
});
