import { STORAGE_KEYS } from '../constants/index.js';

const BASE_URL = import.meta.env.VITE_API_URL || '';
let token = localStorage.getItem(STORAGE_KEYS.token);

export const AUTH_EXPIRED_EVENT = 'auth:expired';

export function setToken(value) {
  token = value;
  if (value) localStorage.setItem(STORAGE_KEYS.token, value);
  else localStorage.removeItem(STORAGE_KEYS.token);
}

export const hasToken = () => Boolean(token);

/** Turn an API path like `/books/1/cover` into an absolute URL for <img src>. */
export const assetUrl = (path) => (path ? (path.startsWith('http') ? path : `${BASE_URL}${path}`) : '');

export class ApiError extends Error {
  constructor(message, status, fields) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fields = fields;
  }
}

async function request(path, { method = 'GET', body, form } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  let payload;
  if (form) {
    payload = form; // the browser sets the multipart boundary itself
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${BASE_URL}/api${path}`, { method, headers, body: payload });
  } catch {
    throw new ApiError('Cannot reach the server. Check that the API is running.', 0);
  }

  const data = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && token) window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    throw new ApiError(data?.message || 'Something went wrong', response.status, data?.errors);
  }
  return data;
}

export const http = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: 'POST', body }),
  patch: (path, body) => request(path, { method: 'PATCH', body }),
  delete: (path) => request(path, { method: 'DELETE' }),
  upload: (path, form, method = 'POST') => request(path, { method, form }),
};
