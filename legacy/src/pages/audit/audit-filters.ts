import type { AuditEntry } from "@/api";

export type AuditStatusFilter = "all" | "ok" | "error";

export interface AuditFilters {
  text: string;
  status: AuditStatusFilter;
  action: string;
}

export const EMPTY_FILTERS: AuditFilters = { text: "", status: "all", action: "" };

/** Filters the already-loaded audit page (the endpoint only paginates). */
export function filterAudit(entries: AuditEntry[], f: AuditFilters): AuditEntry[] {
  const needle = f.text.trim().toLowerCase();
  return entries.filter((e) => {
    if (f.status === "ok" && !e.success) return false;
    if (f.status === "error" && e.success) return false;
    if (f.action && e.action !== f.action) return false;
    if (!needle) return true;
    return [e.key_name, e.action, e.pfx_domain, e.pdf_hash, e.error, e.api_key_id, e.signer?.name, e.signer?.dni, e.signer?.email, e.cert_subject]
      .filter(Boolean)
      .some((v) => String(v).toLowerCase().includes(needle));
  });
}

export function distinctActions(entries: AuditEntry[]): string[] {
  return [...new Set(entries.map((e) => e.action))].sort();
}
