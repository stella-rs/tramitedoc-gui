import type { HttpClient } from "./http";
import type { Health } from "./types";

export function createHealthApi(http: HttpClient) {
  return {
    get: () => http.request<Health>("/api/health", { anonymous: true }),
  };
}
