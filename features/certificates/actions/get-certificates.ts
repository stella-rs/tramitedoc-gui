import { apiRequest } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { CertificateListFilter, ServerCertificateList } from '../types';

// GET /api/admin/certificates: certificates stored (encrypted) in the API, optionally of one entity and/or only test ones
export const getCertificatesAction = (filter: CertificateListFilter = {}): Promise<ActionResult<ServerCertificateList>> => apiRequest<ServerCertificateList>('/api/admin/certificates', { query: { tenant_id: filter.tenantId, is_test: filter.isTest } });
