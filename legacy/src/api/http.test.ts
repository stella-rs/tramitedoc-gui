import { describe, expect, it, vi } from "vitest";
import { createApi } from "./index";
import { ApiError, buildUrl, createHttpClient, formatDetail } from "./http";

function mockFetch(status: number, body?: unknown) {
  return vi.fn(async (_url: string | URL | Request, _init?: RequestInit) => {
    const text = body === undefined ? "" : typeof body === "string" ? body : JSON.stringify(body);
    return new Response(status === 204 ? null : text, { status });
  });
}

function setup(status: number, body?: unknown, token: string | null = "tok") {
  const fetch = mockFetch(status, body);
  const onUnauthorized = vi.fn();
  const http = createHttpClient({ baseUrl: "http://api.test/", getToken: () => token, onUnauthorized, fetch });
  return { fetch, onUnauthorized, api: createApi(http) };
}

describe("buildUrl", () => {
  it("joins base and path and skips empty query values", () => {
    expect(buildUrl("http://x/", "/api/a", { a: 1, b: undefined, c: "", d: null, e: "g l" })).toBe(
      "http://x/api/a?a=1&e=g+l"
    );
  });
});

describe("formatDetail", () => {
  it("uses string details", () => expect(formatDetail("Key no encontrada", "x")).toBe("Key no encontrada"));
  it("joins pydantic-like lists", () => {
    const detail = [
      { type: "missing", loc: ["body", "name"], msg: "Field required" },
      { type: "value_error", loc: ["body"], msg: "bad" },
    ];
    expect(formatDetail(detail, "x")).toBe("name: Field required; bad");
  });
  it("falls back", () => expect(formatDetail(null, "fallback")).toBe("fallback"));
});

describe("http client", () => {
  it("sends the bearer token and parses JSON", async () => {
    const { fetch, api } = setup(200, { keys: [], total: 0 });
    await expect(api.keys.list()).resolves.toEqual({ keys: [], total: 0 });
    const [url, init] = fetch.mock.calls[0];
    expect(url).toBe("http://api.test/api/admin/keys");
    expect((init?.headers as Record<string, string>).Authorization).toBe("Bearer tok");
  });

  it("does not send a token to public endpoints", async () => {
    const { fetch, api } = setup(200, { status: "ok", version: "2.0.0", service: "tramitedoc-api" });
    await api.health.get();
    expect((fetch.mock.calls[0][1]?.headers as Record<string, string>).Authorization).toBeUndefined();
  });

  it("serializes JSON bodies", async () => {
    const { fetch, api } = setup(201, { message: "ok", key: "td_raw", name: "SGD" });
    const res = await api.keys.create({ name: "SGD", check_domains: true });
    expect(res.key).toBe("td_raw");
    const init = fetch.mock.calls[0][1];
    expect(init?.method).toBe("POST");
    expect(JSON.parse(init?.body as string)).toEqual({ name: "SGD", check_domains: true });
  });

  it("returns undefined on 204", async () => {
    const { fetch, api } = setup(204);
    await expect(api.keys.revoke("k1")).resolves.toBeUndefined();
    expect(fetch.mock.calls[0][1]?.method).toBe("DELETE");
  });

  it("encodes path segments", async () => {
    const { fetch, api } = setup(204);
    await api.keys.removeDomain("k1", "sgd.gob.pe/x");
    expect(fetch.mock.calls[0][0]).toBe("http://api.test/api/admin/keys/k1/domains/sgd.gob.pe%2Fx");
  });

  it("throws ApiError with the detail message and reports 401", async () => {
    const { api, onUnauthorized } = setup(401, { detail: "Token inválido" });
    const err = await api.keys.list().catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(401);
    expect(err.message).toBe("Token inválido");
    expect(onUnauthorized).toHaveBeenCalledOnce();
  });

  it("flags 403 as forbidden without logging out", async () => {
    const { api, onUnauthorized } = setup(403, { detail: "Requiere rol admin" });
    const err: ApiError = await api.audit.list().catch((e) => e);
    expect(err.isForbidden).toBe(true);
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it("maps network failures to status 0", async () => {
    const fetch = vi.fn(async () => {
      throw new TypeError("Failed to fetch");
    });
    const api = createApi(createHttpClient({ baseUrl: "http://api.test", fetch }));
    const err: ApiError = await api.health.get().catch((e) => e);
    expect(err.status).toBe(0);
    expect(err.message).toMatch(/CORS/);
  });
});

describe("resource modules", () => {
  it("passes audit pagination", async () => {
    const { fetch, api } = setup(200, { audit: [], limit: 25, offset: 50 });
    await api.audit.list(25, 50);
    expect(fetch.mock.calls[0][0]).toBe("http://api.test/api/admin/audit?limit=25&offset=50");
  });

  it("filters profiles by key or global", async () => {
    const { fetch, api } = setup(200, { profiles: [], total: 0 });
    await api.profiles.list("global");
    await api.profiles.list();
    expect(fetch.mock.calls[0][0]).toBe("http://api.test/api/admin/profiles?key_id=global");
    expect(fetch.mock.calls[1][0]).toBe("http://api.test/api/admin/profiles");
  });

  it("PATCHes keys with null expiry", async () => {
    const { fetch, api } = setup(200, {});
    await api.keys.update("k1", { expires_at: null });
    const init = fetch.mock.calls[0][1];
    expect(init?.method).toBe("PATCH");
    expect(JSON.parse(init?.body as string)).toEqual({ expires_at: null });
  });
});
