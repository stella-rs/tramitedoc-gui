import type { HttpClient, HttpClientOptions, Query, RequestOptions } from './types';

// API error (or network error, status 0); `detail` is the `{"detail": ...}` body
export class ApiError extends Error {
  readonly status: number;
  readonly detail: unknown;
  readonly code: string | undefined;

  constructor(status: number, message: string, detail?: unknown, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.detail = detail;
    this.code = code;
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  get isForbidden(): boolean {
    return this.status === 403;
  }
}

interface ValidationItem {
  loc?: unknown[];
  msg?: string;
}

// Turns `detail` (string or pydantic-style list) into a readable message
export const formatDetail = (detail: unknown, fallback: string): string => {
  if (typeof detail === 'string' && detail.trim()) return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    return detail
      .map((item: ValidationItem): string => {
        const loc = Array.isArray(item?.loc) ? item.loc.filter((p) => p !== 'body').join('.') : '';
        const msg = item?.msg ?? JSON.stringify(item);
        return loc ? `${loc}: ${msg}` : msg;
      })
      .join('; ');
  }
  return fallback;
};

// Base URL + path + query string (empty values skipped)
export const buildUrl = (baseUrl: string, path: string, query?: Query): string => {
  const base = baseUrl.replace(/\/+$/, '');
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== '') params.set(key, String(value));
  }
  const qs = params.toString();
  return `${base}${path}${qs ? `?${qs}` : ''}`;
};

// Minimal fetch client: JSON, Bearer token and typed errors (throws ApiError)
export const createHttpClient = ({ baseUrl, getToken, onUnauthorized, fetch: fetchImpl }: HttpClientOptions): HttpClient => {
  const doFetch = fetchImpl ?? ((...args: Parameters<typeof fetch>): Promise<Response> => fetch(...args));

  return {
    async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
      const headers: Record<string, string> = { Accept: 'application/json' };
      if (options.body !== undefined) headers['Content-Type'] = 'application/json';
      if (!options.anonymous) {
        const token = getToken?.();
        if (token) headers.Authorization = `Bearer ${token}`;
      }

      let response: Response;
      try {
        response = await doFetch(buildUrl(baseUrl, path, options.query), {
          method: options.method ?? 'GET',
          headers,
          body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
          signal: options.signal,
        });
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') throw err;
        throw new ApiError(0, 'No se pudo contactar la API. Verifica que esté corriendo y que APP__SERVER__CORS_ORIGINS incluya este origen.');
      }

      const text = response.status === 204 ? '' : await response.text();
      let data: unknown = undefined;
      if (text) {
        try {
          data = JSON.parse(text);
        } catch {
          data = text;
        }
      }

      if (!response.ok) {
        const detail = data && typeof data === 'object' && 'detail' in data ? (data as { detail: unknown }).detail : data;
        const code = data && typeof data === 'object' && 'code' in data && typeof data.code === 'string' ? data.code : undefined;
        const error = new ApiError(response.status, formatDetail(detail, `Error HTTP ${response.status}`), detail, code);
        if (error.isUnauthorized && !options.anonymous) onUnauthorized?.();
        throw error;
      }
      return data as T;
    },
  };
};
