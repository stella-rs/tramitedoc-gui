import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';

// DELETE /api/admin/tenants/{ref}/samples/{id}: 204
export const deleteTenantSampleAction = (ref: string, sampleId: string): Promise<ActionResult<void>> => apiRequest<void>(`/api/admin/tenants/${enc(ref)}/samples/${enc(sampleId)}`, { method: 'DELETE' });
