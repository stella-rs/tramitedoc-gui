import { apiRequest } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { ServerCertificate, UploadCertificateInput } from '../types';

// POST /api/admin/certificates: the API checks validity, trust and revocation, then stores it encrypted
export const uploadCertificateAction = (input: UploadCertificateInput): Promise<ActionResult<ServerCertificate>> => apiRequest<ServerCertificate>('/api/admin/certificates', { method: 'POST', body: input });
