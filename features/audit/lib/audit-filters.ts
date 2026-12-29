import type { AuditFilters, AuditQuery } from '../types';

export const EMPTY_FILTERS: AuditFilters = { text: '', status: 'all', action: '', kind: 'all', tenant: 'all' };

// Query string of GET /api/admin/audit: the API filters, so it searches the whole log and not only the loaded page
export const auditParams = ({ limit, offset, filters: f }: AuditQuery): Record<string, string | number> => ({
  limit,
  offset,
  kind: f.kind,
  ...(f.tenant !== 'all' ? { tenant_id: f.tenant } : {}),
  ...(f.action ? { action: f.action } : {}),
  ...(f.status !== 'all' ? { success: String(f.status === 'ok') } : {}),
  ...(f.text.trim() ? { q: f.text.trim() } : {}),
});
