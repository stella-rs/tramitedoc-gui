import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { ServerCertificate } from '../types';

// POST /api/admin/tenants/{ref}/test-certificates: the API creates one for the SGD user with that DNI (409 if they have one in force, unless `replace`: it takes the place of the generated one)
export const generateTestCertificateAction = (tenantRef: string, dni: string, key: string, replace = false): Promise<ActionResult<ServerCertificate>> => apiRequest<ServerCertificate>(`/api/admin/tenants/${enc(tenantRef)}/test-certificates`, { method: 'POST', body: { dni, certificate_key: key, ...(replace ? { replace } : {}) } });
