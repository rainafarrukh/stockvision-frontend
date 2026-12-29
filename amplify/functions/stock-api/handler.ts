import type { APIGatewayProxyHandler } from 'aws-lambda';
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';

const s3 = new S3Client();
const headers = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };
const read = async (key: string) => {
  const file = await s3.send(new GetObjectCommand({ Bucket: process.env.SNAPSHOT_BUCKET, Key: key }));
  return file.Body!.transformToString();
};

const search = async (q: string) => {
  const text = q.trim().toLowerCase();
  const { stocks } = JSON.parse(await read('snapshot/_signals_horizon_1_day_limit_600.json'));
  const results = (stocks as { ticker: string; name?: string }[])
    .filter((s) => s.ticker.toLowerCase().includes(text) || (s.name || '').toLowerCase().includes(text))
    .sort((a, b) => Number(b.ticker.toLowerCase() === text) - Number(a.ticker.toLowerCase() === text))
    .map((s) => ({ ticker: s.ticker, name: s.name, type: 'stock', tracked: true }));
  return JSON.stringify({ query: q, results });
};

const compare = async (tickers: string, period: string) => {
  const parts = await Promise.all(
    tickers
      .split(',')
      .map((t) => read(`snapshot/_compare-item_${t.replace(/[^A-Za-z0-9_-]/g, '_')}_period_${period}.json`)),
  );
  const stocks = parts.flatMap((p) => JSON.parse(p).stocks);
  const asOf = stocks.map((s) => s.chart[s.chart.length - 1].date).sort();
  return JSON.stringify({ ...JSON.parse(parts[0]), as_of: asOf[asOf.length - 1], stocks });
};

const simulator = async (path: string, horizon: string, cash: number) => {
  if (!(cash > 0)) throw new Error('bad amount');
  const data = JSON.parse(
    await read(`snapshot/${`${path}?horizon=${horizon}&initial_cash=10000`.replace(/[^A-Za-z0-9_-]/g, '_')}.json`),
  );
  const money = (v: number) => Math.round((v * cash) / 100) / 100;
  for (const k of ['initial_cash', 'final_value', 'profit']) data.strategy[k] = money(data.strategy[k]);
  for (const k of ['final_value', 'profit']) data.buy_and_hold_benchmark[k] = money(data.buy_and_hold_benchmark[k]);
  for (const t of data.trades) t.pnl = money(t.pnl);
  return JSON.stringify(data);
};

export const handler: APIGatewayProxyHandler = async (event) => {
  const q = event.queryStringParameters || {};
  const query = Object.keys(q)
    .sort()
    .map((k) => `${k}=${q[k]}`)
    .join('&');
  const key = `snapshot/${(event.path + (query ? `?${query}` : '')).replace(/[^A-Za-z0-9_-]/g, '_')}.json`;
  console.log(`GET ${key} by ${event.requestContext.authorizer?.claims?.email}`);
  try {
    const body =
      event.path === '/search'
        ? await search(q.q || '')
        : event.path === '/compare'
          ? await compare(q.tickers || '', q.period || '1Y')
          : event.path.startsWith('/simulator/') && event.path !== '/simulator/ranking'
            ? await simulator(event.path, q.horizon || '', Number(q.initial_cash))
            : await read(key);
    return { statusCode: 200, headers, body };
  } catch {
    return { statusCode: 404, headers, body: JSON.stringify({ detail: 'This data is not on the live site yet.' }) };
  }
};
