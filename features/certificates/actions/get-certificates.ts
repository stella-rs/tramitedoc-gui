import { apiRequest } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { ServerCertificateList } from '../types';

// GET /api/admin/certificates: certificates stored (encrypted) in the API
export const getCertificatesAction = (): Promise<ActionResult<ServerCertificateList>> => apiRequest<ServerCertificateList>('/api/admin/certificates');
