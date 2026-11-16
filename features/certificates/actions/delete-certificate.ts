import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';

// DELETE /api/admin/certificates/{id}: removes the stored .pfx for good
export const deleteCertificateAction = (id: string): Promise<ActionResult<void>> => apiRequest<void>(`/api/admin/certificates/${enc(id)}`, { method: 'DELETE' });
