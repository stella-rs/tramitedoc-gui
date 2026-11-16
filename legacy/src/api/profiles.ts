import type { HttpClient } from "./http";
import type { ProfileInput, ProfileList, ProfileScope, ProfileUpdate, SigningProfile } from "./types";

const enc = encodeURIComponent;

/** /api/admin/profiles: perfiles de firma globales o por sistema. */
export function createProfilesApi(http: HttpClient) {
  return {
    list: (scope?: ProfileScope) => http.request<ProfileList>("/api/admin/profiles", { query: { key_id: scope } }),
    get: (id: string) => http.request<SigningProfile>(`/api/admin/profiles/${enc(id)}`),
    create: (input: ProfileInput) => http.request<SigningProfile>("/api/admin/profiles", { method: "POST", body: input }),
    update: (id: string, input: ProfileUpdate) =>
      http.request<SigningProfile>(`/api/admin/profiles/${enc(id)}`, { method: "PATCH", body: input }),
    remove: (id: string) => http.request<void>(`/api/admin/profiles/${enc(id)}`, { method: "DELETE" }),
  };
}
