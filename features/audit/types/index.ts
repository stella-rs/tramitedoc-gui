import type { ActionQueryState } from '@/hooks/types';
import type { Tenant } from '@/features/tenants/types';

// One audit log entry (GET /api/admin/audit)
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
  // The key's entity, or the one the event is about; the name is null when it was deleted
  tenant_id?: string;
  tenant_name?: string | null;
  // Only in events (changes, tests and rejected attempts); a signature has none of these
  kind?: 'event';
  // null = someone signed in without the admin role
  actor?: AuditActor | null;
  target?: AuditTarget | null;
  detail?: string | null;
  // Names of the changed fields, comma separated
  fields?: string | null;
}

export interface AuditActor {
  type: 'admin' | 'system' | 'signer';
  sub: string;
  name: string;
  email: string;
  dni: string;
}

export interface AuditTarget {
  type: string;
  id: string | null;
  name: string | null;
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
  // Matching records; absent in an API without events
  total?: number;
}

export interface AuditQuery {
  limit: number;
  offset: number;
  filters: AuditFilters;
}

export type AuditKindFilter = 'all' | 'signature' | 'event';

export type AuditStatusFilter = 'all' | 'ok' | 'error';

export interface AuditFilters {
  text: string;
  status: AuditStatusFilter;
  action: string;
  kind: AuditKindFilter;
  // Entity id, or 'all'
  tenant: string;
}

export interface UseAuditPageResult {
  query: ActionQueryState<AuditPage>;
  entries: AuditEntry[];
  total: number | undefined;
  // The API still records only signatures
  outdated: boolean;
  tenants: Tenant[];
  // Search box; it reaches the filters shortly after typing
  text: string;
  setText: (text: string) => void;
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
}
