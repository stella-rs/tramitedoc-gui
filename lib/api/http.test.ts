import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiRequest, setTokenProvider, setUnauthorizedHandler } from './client';
import { ApiError, buildUrl, createHttpClient, formatDetail } from './http';

const mockFetch = (status: number, body?: unknown): ReturnType<typeof vi.fn> =>
  vi.fn(async (): Promise<Response> => {
    const text = body === undefined ? '' : typeof body === 'string' ? body : JSON.stringify(body);
    return new Response(status === 204 ? null : text, { status });
  });

const setup = (status: number, body?: unknown, token: string | null = 'tok'): { fetch: ReturnType<typeof vi.fn>; onUnauthorized: ReturnType<typeof vi.fn>; http: ReturnType<typeof createHttpClient> } => {
  const fetch = mockFetch(status, body);
  const onUnauthorized = vi.fn();
  const http = createHttpClient({ baseUrl: 'http://api.test/', getToken: () => token, onUnauthorized, fetch: fetch as unknown as typeof globalThis.fetch });
  return { fetch, onUnauthorized, http };
};

describe('buildUrl', () => {
  it('joins base and path and skips empty query values', () => {
    expect(buildUrl('http://x/', '/api/a', { a: 1, b: undefined, c: '', d: null, e: 'g l' })).toBe('http://x/api/a?a=1&e=g+l');
  });
});

describe('formatDetail', () => {
  it('uses string details', () => expect(formatDetail('Key no encontrada', 'x')).toBe('Key no encontrada'));
  it('joins pydantic-like lists', () => {
    const detail = [
      { type: 'missing', loc: ['body', 'name'], msg: 'Field required' },
      { type: 'value_error', loc: ['body'], msg: 'bad' },
    ];
    expect(formatDetail(detail, 'x')).toBe('name: Field required; bad');
  });
  it('falls back', () => expect(formatDetail(null, 'fallback')).toBe('fallback'));
});

describe('http client', () => {
  it('sends the bearer token and parses JSON', async () => {
    const { fetch, http } = setup(200, { keys: [], total: 0 });
    await expect(http.request('/api/admin/keys')).resolves.toEqual({ keys: [], total: 0 });
    const [url, init] = fetch.mock.calls[0];
    expect(url).toBe('http://api.test/api/admin/keys');
    expect((init?.headers as Record<string, string>).Authorization).toBe('Bearer tok');
  });

  it('does not send a token to public endpoints', async () => {
    const { fetch, http } = setup(200, { status: 'ok' });
    await http.request('/api/health', { anonymous: true });
    expect((fetch.mock.calls[0][1]?.headers as Record<string, string>).Authorization).toBeUndefined();
  });

  it('serializes JSON bodies', async () => {
    const { fetch, http } = setup(201, { key: 'td_raw' });
    await http.request('/api/admin/keys', { method: 'POST', body: { name: 'SGD', check_domains: true } });
    const init = fetch.mock.calls[0][1];
    expect(init?.method).toBe('POST');
    expect(JSON.parse(init?.body as string)).toEqual({ name: 'SGD', check_domains: true });
  });

  it('returns undefined on 204', async () => {
    const { http } = setup(204);
    await expect(http.request('/api/admin/keys/k1', { method: 'DELETE' })).resolves.toBeUndefined();
  });

  it('throws ApiError with the detail message and reports 401', async () => {
    const { http, onUnauthorized } = setup(401, { detail: 'Token inválido' });
    const err = await http.request('/api/admin/keys').catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect((err as ApiError).status).toBe(401);
    expect((err as ApiError).message).toBe('Token inválido');
    expect(onUnauthorized).toHaveBeenCalledOnce();
  });

  it('flags 403 as forbidden without logging out', async () => {
    const { http, onUnauthorized } = setup(403, { detail: 'Requiere rol admin' });
    const err = (await http.request('/api/admin/audit').catch((e: unknown) => e)) as ApiError;
    expect(err.isForbidden).toBe(true);
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('maps network failures to status 0', async () => {
    const fetch = vi.fn(async (): Promise<Response> => {
      throw new TypeError('Failed to fetch');
    });
    const http = createHttpClient({ baseUrl: 'http://api.test', fetch });
    const err = (await http.request('/api/health').catch((e: unknown) => e)) as ApiError;
    expect(err.status).toBe(0);
    expect(err.message).toMatch(/CORS/);
  });
});

describe('apiRequest', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('wraps data in ok:true with the registered token', async () => {
    const fetch = mockFetch(200, { total: 0 });
    vi.stubGlobal('fetch', fetch);
    setTokenProvider(() => 'abc');
    await expect(apiRequest('/api/admin/keys')).resolves.toEqual({ ok: true, data: { total: 0 } });
    expect((fetch.mock.calls[0][1]?.headers as Record<string, string>).Authorization).toBe('Bearer abc');
  });

  it('returns failures instead of throwing and calls the 401 handler', async () => {
    vi.stubGlobal('fetch', mockFetch(401, { detail: 'Token expirado' }));
    const onUnauthorized = vi.fn();
    setUnauthorizedHandler(onUnauthorized);
    await expect(apiRequest('/api/admin/keys')).resolves.toEqual({ ok: false, status: 401, message: 'Token expirado', detail: 'Token expirado' });
    expect(onUnauthorized).toHaveBeenCalledOnce();
  });
});
