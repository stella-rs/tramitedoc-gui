import type { HttpClient } from "./http";
import type {
  AddDomainResult,
  ApiKeyDetail,
  ApiKeyList,
  CreateKeyInput,
  CreateKeyResult,
  TestSignInput,
  TestSignResult,
  TestTemplateList,
  TestTemplatePdf,
  UpdateKeyInput,
} from "./types";

const enc = encodeURIComponent;

/** /api/admin/keys: credenciales (API keys) de los sistemas y sus dominios. */
export function createKeysApi(http: HttpClient) {
  return {
    list: () => http.request<ApiKeyList>("/api/admin/keys"),
    /** `ref` = UUID or slug. */
    get: (ref: string) => http.request<ApiKeyDetail>(`/api/admin/keys/${enc(ref)}`),
    create: (input: CreateKeyInput) => http.request<CreateKeyResult>("/api/admin/keys", { method: "POST", body: input }),
    update: (id: string, input: UpdateKeyInput) =>
      http.request<ApiKeyDetail>(`/api/admin/keys/${enc(id)}`, { method: "PATCH", body: input }),
    /** Revoca la key (no se puede deshacer). */
    revoke: (id: string) => http.request<void>(`/api/admin/keys/${enc(id)}`, { method: "DELETE" }),
    addDomain: (id: string, domain: string) =>
      http.request<AddDomainResult>(`/api/admin/keys/${enc(id)}/domains`, { method: "POST", body: { domain } }),
    removeDomain: (id: string, domain: string) =>
      http.request<void>(`/api/admin/keys/${enc(id)}/domains/${enc(domain)}`, { method: "DELETE" }),
    /** Test PDFs and the test certificate bundled in the API. */
    testTemplates: () => http.request<TestTemplateList>("/api/admin/test-templates"),
    /** One template's PDF (base64), for its thumbnail and preview. */
    testTemplatePdf: (templateId: string) =>
      http.request<TestTemplatePdf>(`/api/admin/test-templates/${enc(templateId)}`),
    /** Signs a bundled template as this system (test certificate) and validates the result. */
    testSign: (id: string, input: TestSignInput) =>
      http.request<TestSignResult>(`/api/admin/keys/${enc(id)}/test-sign`, { method: "POST", body: input }),
  };
}
