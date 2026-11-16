import { apiRequest } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { AuditPage } from '@/features/audit/types';

// GET /api/admin/audit: the latest 100 signatures for the home summary
export const getRecentAuditAction = (): Promise<ActionResult<AuditPage>> => apiRequest<AuditPage>('/api/admin/audit', { query: { limit: 100, offset: 0 } });
