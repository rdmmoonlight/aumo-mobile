import { AppLogger } from '../crashlog/appLogger';
import { sessionManager } from './sessionManager';
import { SessionExpiredError, sessionExpiredHandler } from './sessionExpiredHandler';

// HANYA scheme+host, TANPA path. Seluruh endpoint berada di bawah prefix "/api/v1",
// jadi path di setiap modul API ditulis absolut mulai dari "/"
// (mis. "/api/v1/auth/login", "/api/v1/periods").
export const BASE_URL = 'https://aumo.onrender.com';

// Render free-tier bisa cold start 30-60 detik. Timeout bawaan terlalu pendek,
// request keburu dianggap gagal padahal server masih booting.
const NETWORK_TIMEOUT_MS = 45_000;

// Galat seragam untuk semua kegagalan jaringan, timeout, dan response tidak valid.
// Status HTTP 4xx/5xx TIDAK melempar galat: pemanggil memeriksa response.status
// dan membaca body galat, sama seperti expectSuccess = false di ApiClient.kt.
export class ApiError extends Error {
  readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
type QueryValue = string | number | boolean | null | undefined;

export type RequestOptions = {
  query?: Record<string, QueryValue>;
  body?: unknown;
};

function buildUrl(path: string, query?: RequestOptions['query']): string {
  if (!path.startsWith('/')) {
    throw new ApiError(`Path harus diawali "/": ${path}`);
  }
  const pairs = Object.entries(query ?? {})
    .filter(([, value]) => value !== undefined && value !== null)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
  return `${BASE_URL}${path}${pairs.length > 0 ? `?${pairs.join('&')}` : ''}`;
}

async function send(method: Method, path: string, options: RequestOptions): Promise<Response> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  // Setiap request menyertakan token bila sesi aktif (padanan AuthPlugin).
  if (sessionManager.isLoggedIn()) {
    headers.Authorization = `Bearer ${sessionManager.token}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), NETWORK_TIMEOUT_MS);
  try {
    return await fetch(buildUrl(path, options.query), {
      method,
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (controller.signal.aborted) {
      throw new ApiError('Server tidak merespons. Silakan coba lagi.');
    }
    throw new ApiError('Tidak dapat terhubung ke server. Periksa koneksi internet Anda.');
  } finally {
    clearTimeout(timer);
  }
}

// Respons 401 di endpoint selain login berarti token tidak berlaku lagi: sesi dibersihkan,
// pengguna diarahkan ke Login, dan pemanggil dihentikan dengan SessionExpiredError.
async function request(method: Method, path: string, options: RequestOptions = {}): Promise<Response> {
  const response = await send(method, path, options);
  // Hanya method, path, dan status: tanpa query, body, atau token (padanan ApiClient.kt).
  if (response.status >= 400) {
    const message = `${method} ${path} -> ${response.status}`;
    if (response.status >= 500) AppLogger.error('HTTP', message);
    else AppLogger.warn('HTTP', message);
  }
  if (sessionExpiredHandler.isSessionExpiry(response.status, path)) {
    sessionExpiredHandler.handle();
    throw new SessionExpiredError();
  }
  return response;
}

export const apiClient = {
  request,
  get: (path: string, query?: RequestOptions['query']) => request('GET', path, { query }),
  post: (path: string, body?: unknown) => request('POST', path, { body }),
  put: (path: string, body?: unknown) => request('PUT', path, { body }),
  patch: (path: string, body?: unknown) => request('PATCH', path, { body }),
  delete: (path: string) => request('DELETE', path),
};
