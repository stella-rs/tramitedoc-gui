import { apiRequest } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { AuditPage, AuditQuery } from '../types';

// GET /api/admin/audit: one page of the signature log, most recent first
export const getAuditAction = ({ limit, offset }: AuditQuery): Promise<ActionResult<AuditPage>> => apiRequest<AuditPage>('/api/admin/audit', { query: { limit, offset } });
