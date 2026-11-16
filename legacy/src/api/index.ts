import { createAuditApi } from "./audit";
import { createCertificatesApi } from "./certificates";
import { createHealthApi } from "./health";
import type { HttpClient } from "./http";
import { createKeysApi } from "./keys";
import { createProfilesApi } from "./profiles";

export function createApi(http: HttpClient) {
  return {
    health: createHealthApi(http),
    keys: createKeysApi(http),
    audit: createAuditApi(http),
    profiles: createProfilesApi(http),
    certificates: createCertificatesApi(http),
  };
}

export type TramitedocApi = ReturnType<typeof createApi>;

export { ApiError, createHttpClient, formatDetail } from "./http";
export type * from "./types";
