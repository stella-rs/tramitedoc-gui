import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { SystemLogoKind } from '@/features/systems/types';

// DELETE /api/admin/tenants/{ref}/logos/{kind}: 204; 404 when that kind has no logo
export const deleteTenantLogoAction = (ref: string, kind: SystemLogoKind): Promise<ActionResult<void>> => apiRequest<void>(`/api/admin/tenants/${enc(ref)}/logos/${enc(kind)}`, { method: 'DELETE' });
