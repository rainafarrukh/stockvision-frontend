// One place for every call to the StockVision backend.
export const API = 'http://localhost:8000/api';
export const GOOGLE_CLIENT_ID = '568272400304-nprjragkaphfinum2j4c9dckcihk3t96.apps.googleusercontent.com';

export const isEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

export async function api(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('sv_token');
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail = Array.isArray(data.detail) ? data.detail[0].msg : data.detail;
    throw new Error(detail || 'Something went wrong. Please try again.');
  }
  return data;
}
