/**
 * Thin REST client for the SkillBridge Express API.
 *  - attaches the JWT from localStorage
 *  - throws ApiError with the server's message (so pages can toast it)
 */
function resolveApiBase() {
  const raw = (import.meta.env?.VITE_API_URL || '').trim().replace(/\/+$/, '');
  if (!raw) return '/api';
  if (/^https?:\/\//i.test(raw) && !/\/api$/i.test(raw)) return `${raw}/api`;
  return raw;
}
const API_BASE = resolveApiBase();
function assertProductionApiConfigured() {
  if (import.meta.env?.PROD && API_BASE === '/api') {
    throw new ApiError(503, 'Backend API URL is not configured for production (missing VITE_API_URL).');
  }
}
const TOKEN_KEY = 'sb_auth_token'; // not prefixed skillbridge_ so cache clears keep the session
export class ApiError extends Error {
  status;
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY)),
};
export async function api(path, options = {}) {
  assertProductionApiConfigured();
  const headers = {};
  const token = tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;
  let body;
  if (options.form) body = options.form;
  else if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(options.body);
  }
  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, { method: options.method || (body ? 'POST' : 'GET'), headers, body });
  } catch {
    throw new ApiError(0, 'Cannot reach the SkillBridge server. Is the backend running?');
  }
  let data = null;
  if (res.status !== 204) {
    const contentType = (res.headers?.get?.('content-type') || '').toLowerCase();
    const text = await res.text().catch(() => '');
    const looksLikeHtml = contentType.includes('text/html') || /^\s*<!doctype|^\s*<html/i.test(text);
    if (looksLikeHtml) {
      throw new ApiError(
        res.status === 200 ? 502 : res.status,
        'Received HTML instead of JSON from the API. Verify VITE_API_URL and backend routing.'
      );
    }
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        if (res.ok) {
          throw new ApiError(502, 'Received an unexpected non-JSON response from the API server.');
        }
      }
    }
  }
  if (!res.ok) {
    if (res.status === 401 && token) window.dispatchEvent(new CustomEvent('skillbridge:unauthorized'));
    throw new ApiError(res.status, data?.message || `Request failed (${res.status})`);
  }
  return data;
}
/** Absolute URL for files served by the API (e.g. legacy relative URLs). */
export const fileUrl = (p) => {
  if (!p || /^https?:/.test(p) || p === '#') return p;
  const origin = API_BASE.startsWith('http') ? API_BASE.replace(/\/api\/?$/, '') : '';
  return `${origin}${p}`;
};
/** Fetches a protected binary/PDF route using the JWT and opens it in a new tab. */
export async function openAuthenticatedFile(path) {
  assertProductionApiConfigured();
  const headers = {};
  const token = tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;
  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, { headers });
  } catch {
    throw new ApiError(0, 'Cannot reach the SkillBridge server. Is the backend running?');
  }
  const contentType = (res.headers?.get?.('content-type') || '').toLowerCase();
  if (contentType.includes('text/html')) {
    throw new ApiError(502, 'Received HTML instead of a file from the API. Verify VITE_API_URL and backend routing.');
  }
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new ApiError(res.status, data?.message || `Could not load file (${res.status})`);
  }
  const blob = await res.blob();
  const objectUrl = URL.createObjectURL(blob);
  window.open(objectUrl, '_blank', 'noopener,noreferrer');
  setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
}
/**
 * MongoDB-compatible ObjectId generated in the browser, so optimistic UI
 * updates and the server record share the same id.
 */
export function newId() {
  const ts = Math.floor(Date.now() / 1000)
    .toString(16)
    .padStart(8, '0');
  const rand = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, '0')).join('');
  return ts + rand;
}
/**
 * Fire a write to the server without blocking the UI. On failure the cache is
 * re-synced from the server and an error event is raised (shown as a toast).
 */
export function sync(promise, onSuccess) {
  return promise
    .then((data) => {
      onSuccess?.(data);
      window.dispatchEvent(new CustomEvent('skillbridge:data-changed'));
      return data;
    })
    .catch((err) => {
      window.dispatchEvent(new CustomEvent('skillbridge:sync-error', { detail: err.message }));
      window.dispatchEvent(new CustomEvent('skillbridge:resync'));
      return undefined;
    });
}
