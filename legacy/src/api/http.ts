/** Error de la API (o de red, con status 0). `detail` es el cuerpo `{"detail": ...}`. */
export class ApiError extends Error {
  readonly status: number;
  readonly detail: unknown;

  constructor(status: number, message: string, detail?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
  }

  get isUnauthorized() {
    return this.status === 401;
  }

  get isForbidden() {
    return this.status === 403;
  }
}

interface ValidationItem {
  loc?: unknown[];
  msg?: string;
}

/** Convierte `detail` (string o lista estilo pydantic) en un mensaje legible. */
export function formatDetail(detail: unknown, fallback: string): string {
  if (typeof detail === "string" && detail.trim()) return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    return detail
      .map((item: ValidationItem) => {
        const loc = Array.isArray(item?.loc) ? item.loc.filter((p) => p !== "body").join(".") : "";
        const msg = item?.msg ?? JSON.stringify(item);
        return loc ? `${loc}: ${msg}` : msg;
      })
      .join("; ");
  }
  return fallback;
}

export type Query = Record<string, string | number | boolean | null | undefined>;

export interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  query?: Query;
  body?: unknown;
  /** Endpoint público: no envía Authorization. */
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

export function buildUrl(baseUrl: string, path: string, query?: Query): string {
  const base = baseUrl.replace(/\/+$/, "");
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== "") params.set(key, String(value));
  }
  const qs = params.toString();
  return `${base}${path}${qs ? `?${qs}` : ""}`;
}

/** Cliente `fetch` mínimo: JSON, Bearer token y errores tipados. */
export function createHttpClient({ baseUrl, getToken, onUnauthorized, fetch: fetchImpl }: HttpClientOptions): HttpClient {
  const doFetch = fetchImpl ?? ((...args: Parameters<typeof fetch>) => fetch(...args));

  return {
    async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
      const headers: Record<string, string> = { Accept: "application/json" };
      if (options.body !== undefined) headers["Content-Type"] = "application/json";
      if (!options.anonymous) {
        const token = getToken?.();
        if (token) headers.Authorization = `Bearer ${token}`;
      }

      let response: Response;
      try {
        response = await doFetch(buildUrl(baseUrl, path, options.query), {
          method: options.method ?? "GET",
          headers,
          body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
          signal: options.signal,
        });
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") throw err;
        throw new ApiError(
          0,
          "No se pudo contactar la API. Verifica que esté corriendo y que TRAMITEDOC__SERVER__CORS_ORIGINS incluya este origen."
        );
      }

      const text = response.status === 204 ? "" : await response.text();
      let data: unknown = undefined;
      if (text) {
        try {
          data = JSON.parse(text);
        } catch {
          data = text;
        }
      }

      if (!response.ok) {
        const detail = data && typeof data === "object" && "detail" in data ? (data as { detail: unknown }).detail : data;
        const error = new ApiError(response.status, formatDetail(detail, `Error HTTP ${response.status}`), detail);
        if (error.isUnauthorized && !options.anonymous) onUnauthorized?.();
        throw error;
      }
      return data as T;
    },
  };
}
