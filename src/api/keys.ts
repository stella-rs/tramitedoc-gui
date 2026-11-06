import type { HttpClient } from "./http";
import type { AddDomainResult, ApiKeyDetail, ApiKeyList, CreateKeyInput, CreateKeyResult, UpdateKeyInput } from "./types";

const enc = encodeURIComponent;

/** /api/admin/keys: credenciales (API keys) de los sistemas y sus dominios. */
export function createKeysApi(http: HttpClient) {
  return {
    list: () => http.request<ApiKeyList>("/api/admin/keys"),
    get: (id: string) => http.request<ApiKeyDetail>(`/api/admin/keys/${enc(id)}`),
    create: (input: CreateKeyInput) => http.request<CreateKeyResult>("/api/admin/keys", { method: "POST", body: input }),
    update: (id: string, input: UpdateKeyInput) =>
      http.request<ApiKeyDetail>(`/api/admin/keys/${enc(id)}`, { method: "PATCH", body: input }),
    /** Revoca la key (no se puede deshacer). */
    revoke: (id: string) => http.request<void>(`/api/admin/keys/${enc(id)}`, { method: "DELETE" }),
    addDomain: (id: string, domain: string) =>
      http.request<AddDomainResult>(`/api/admin/keys/${enc(id)}/domains`, { method: "POST", body: { domain } }),
    removeDomain: (id: string, domain: string) =>
      http.request<void>(`/api/admin/keys/${enc(id)}/domains/${enc(domain)}`, { method: "DELETE" }),
  };
}
