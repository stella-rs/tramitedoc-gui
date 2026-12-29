import { config } from '@/lib/env';
import { ApiError, createHttpClient } from './http';
import type { ActionResult, ApiFailure, HttpClient, RequestOptions } from './types';

// The signed-in user's token and the 401 handler, registered by AuthProvider (features/auth)
let tokenProvider: () => string | null = (): string | null => null;
let unauthorizedHandler: () => void = (): void => {};

export const setTokenProvider = (provider: () => string | null): void => {
  tokenProvider = provider;
};

export const setUnauthorizedHandler = (handler: () => void): void => {
  unauthorizedHandler = handler;
};

// One client for the whole app; the token is read on every request
const http: HttpClient = createHttpClient({ baseUrl: config.apiUrl, getToken: (): string | null => tokenProvider(), onUnauthorized: (): void => unauthorizedHandler() });

// Any thrown value as an ApiFailure
export const toFailure = (error: unknown): ApiFailure => {
  if (error instanceof ApiError) return { status: error.status, message: error.message, detail: error.detail, code: error.code };
  return { status: 0, message: error instanceof Error ? error.message : 'Error inesperado.' };
};

// Calls tramitedoc-api from the browser; every feature action goes through here and never throws
export const apiRequest = async <T>(path: string, options?: RequestOptions): Promise<ActionResult<T>> => {
  try {
    return { ok: true, data: await http.request<T>(path, options) };
  } catch (error) {
    return { ok: false, ...toFailure(error) };
  }
};

// Path segment escaping for ids, domains, slugs…
export const enc = encodeURIComponent;
