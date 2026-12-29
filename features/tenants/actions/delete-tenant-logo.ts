import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';

// DELETE /api/admin/tenants/{ref}/logos: removes the logo of every stamp kind; 404 when there was none
export const deleteTenantLogoAction = (ref: string): Promise<ActionResult<void>> => apiRequest<void>(`/api/admin/tenants/${enc(ref)}/logos`, { method: 'DELETE' });
