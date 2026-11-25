import type { AuditEntry, AuditFilters } from '../types';

export const EMPTY_FILTERS: AuditFilters = { text: '', status: 'all', action: '' };

// Filters the audit page already loaded (the endpoint only paginates); `ownerOf` adds the entity SGD name to the text search
export const filterAudit = (entries: AuditEntry[], f: AuditFilters, ownerOf?: (e: AuditEntry) => string): AuditEntry[] => {
  const needle = f.text.trim().toLowerCase();
  return entries.filter((e) => {
    if (f.status === 'ok' && !e.success) return false;
    if (f.status === 'error' && e.success) return false;
    if (f.action && e.action !== f.action) return false;
    if (!needle) return true;
    return [ownerOf?.(e), e.key_name, e.action, e.pfx_domain, e.pdf_hash, e.error, e.api_key_id, e.signer?.name, e.signer?.dni, e.signer?.email, e.cert_subject].filter(Boolean).some((v) => String(v).toLowerCase().includes(needle));
  });
};

export const distinctActions = (entries: AuditEntry[]): string[] => [...new Set(entries.map((e) => e.action))].sort();
