// Query string values; undefined, null and '' are left out
export type Query = Record<string, string | number | boolean | null | undefined>;

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  query?: Query;
  body?: unknown;
  // Public endpoint: sends no Authorization header
  anonymous?: boolean;
  signal?: AbortSignal;
}

export interface HttpClientOptions {
  baseUrl: string;
  getToken?: () => string | null;
  onUnauthorized?: () => void;
  fetch?: typeof fetch;
}

export interface HttpClient {
  request<T>(path: string, options?: RequestOptions): Promise<T>;
}

// A failed call: HTTP status (0 = network/CORS), readable message and the raw `detail` body
export interface ApiFailure {
  status: number;
  message: string;
  detail?: unknown;
  // Machine code of a refusal (e.g. certificate_key_required)
  code?: string;
}

// What every feature action returns: never throws
export type ActionResult<T> = { ok: true; data: T } | ({ ok: false } & ApiFailure);
