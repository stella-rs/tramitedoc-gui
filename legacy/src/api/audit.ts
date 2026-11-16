import type { HttpClient } from "./http";
import type { AuditPage } from "./types";

export function createAuditApi(http: HttpClient) {
  return {
    list: (limit = 50, offset = 0) => http.request<AuditPage>("/api/admin/audit", { query: { limit, offset } }),
  };
}
