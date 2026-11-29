import type { APIGatewayProxyHandler } from 'aws-lambda';
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';

const s3 = new S3Client();
const headers = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };

// The daily job's results are saved in S3 as one JSON file per page request.
// The file name is the request path and its query (sorted), with other characters turned into "_".
export const handler: APIGatewayProxyHandler = async (event) => {
  const q = event.queryStringParameters || {};
  const query = Object.keys(q)
    .sort()
    .map((k) => `${k}=${q[k]}`)
    .join('&');
  const key = `snapshot/${(event.path + (query ? `?${query}` : '')).replace(/[^A-Za-z0-9_-]/g, '_')}.json`;
  console.log(`GET ${key} by ${event.requestContext.authorizer?.claims?.email}`);
  try {
    const file = await s3.send(new GetObjectCommand({ Bucket: process.env.SNAPSHOT_BUCKET, Key: key }));
    return { statusCode: 200, headers, body: await file.Body!.transformToString() };
  } catch {
    return { statusCode: 404, headers, body: JSON.stringify({ detail: 'This data is not on the live site yet.' }) };
  }
};
