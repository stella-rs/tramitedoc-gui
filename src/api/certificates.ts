import type { HttpClient } from "./http";
import type { ServerCertificate, ServerCertificateList, UpdateCertificateInput, UploadCertificateInput } from "./types";

const enc = encodeURIComponent;

/** /api/admin/certificates: certificados guardados (cifrados) en la API. */
export function createCertificatesApi(http: HttpClient) {
  return {
    list: () => http.request<ServerCertificateList>("/api/admin/certificates"),
    upload: (input: UploadCertificateInput) =>
      http.request<ServerCertificate>("/api/admin/certificates", { method: "POST", body: input }),
    update: (id: string, input: UpdateCertificateInput) =>
      http.request<ServerCertificate>(`/api/admin/certificates/${enc(id)}`, { method: "PATCH", body: input }),
    remove: (id: string) => http.request<void>(`/api/admin/certificates/${enc(id)}`, { method: "DELETE" }),
  };
}
