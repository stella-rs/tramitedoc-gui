import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { ServerCertificate, UpdateCertificateInput } from '../types';

// PATCH /api/admin/certificates/{id}: name, allowed users and active flag
export const updateCertificateAction = (id: string, input: UpdateCertificateInput): Promise<ActionResult<ServerCertificate>> => apiRequest<ServerCertificate>(`/api/admin/certificates/${enc(id)}`, { method: 'PATCH', body: input });
