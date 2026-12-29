import { apiRequest } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import { auditParams } from '../lib/audit-filters';
import type { AuditPage, AuditQuery } from '../types';

// GET /api/admin/audit: one page of the log (signatures and events), filtered by the API, most recent first
export const getAuditAction = (query: AuditQuery): Promise<ActionResult<AuditPage>> => apiRequest<AuditPage>('/api/admin/audit', { query: auditParams(query) });
