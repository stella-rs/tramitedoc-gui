import type { ActionQueryState } from '@/hooks/types';

// One server signature log entry (GET /api/admin/audit)
export interface AuditEntry {
  id: string;
  api_key_id: string | null;
  key_name: string | null;
  action: string;
  pfx_domain: string | null;
  pdf_hash: string | null;
  pages_stamped: number | null;
  success: boolean;
  error: string | null;
  ts: string;
  // 2.x, only when recorded
  signer?: AuditSigner;
  cert_subject?: string;
  cert_serial?: string;
  client_ip?: string;
  session_id?: string;
}

// Zitadel user who signed (`X-Signer-Token`)
export interface AuditSigner {
  sub: string;
  name: string;
  email: string;
  dni: string;
  mfa: boolean;
}

// One page of the audit log
export interface AuditPage {
  audit: AuditEntry[];
  limit: number;
  offset: number;
}

export interface AuditQuery {
  limit: number;
  offset: number;
}

export type AuditStatusFilter = 'all' | 'ok' | 'error';

// Client-side filters over the loaded page (the endpoint only paginates)
export interface AuditFilters {
  text: string;
  status: AuditStatusFilter;
  action: string;
}

export interface UseAuditPageResult {
  query: ActionQueryState<AuditPage>;
  // "SGD de <entidad>" of the entry's key, else the key name ('' = none)
  ownerOf: (entry: AuditEntry) => string;
  entries: AuditEntry[];
  rows: AuditEntry[];
  actions: string[];
  filters: AuditFilters;
  setFilter: (patch: Partial<AuditFilters>) => void;
  limit: number;
  offset: number;
  pageSizes: number[];
  setLimit: (limit: number) => void;
  hasPrevious: boolean;
  hasNext: boolean;
  previous: () => void;
  next: () => void;
}

export interface AuditRowProps {
  entry: AuditEntry;
  // Entity SGD (or key name) that signed
  owner: string;
}
