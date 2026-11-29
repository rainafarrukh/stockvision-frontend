// One place for every call to the StockVision backend.
import { idToken } from './auth';

import outputs from './amplify_outputs.json';

// The REST API on AWS (API Gateway + Lambda), or the local FastAPI if no AWS address is set
export const API = outputs.custom?.restApiUrl?.replace(/\/$/, '') || 'http://localhost:8000/api';

export const isEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

export async function api(path, { method = 'GET', body } = {}) {
  const token = await idToken();
  let res;
  try {
    res = await fetch(`${API}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: token }),
      },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error("Can't reach the StockVision API. Please check your connection and try again.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail = Array.isArray(data.detail) ? data.detail[0].msg : data.detail;
    throw new Error(detail || 'Something went wrong. Please try again.');
  }
  return data;
}
