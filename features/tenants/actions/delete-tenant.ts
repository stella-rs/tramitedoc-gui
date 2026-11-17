import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';

// DELETE /api/admin/tenants/{ref}: only an entity without systems or certificates (409 otherwise)
export const deleteTenantAction = (ref: string): Promise<ActionResult<void>> => apiRequest<void>(`/api/admin/tenants/${enc(ref)}`, { method: 'DELETE' });
