import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { StampStyle } from '@/features/profiles/types';

// DELETE /api/admin/tenants/{ref}/document-types/{code}/stamps/{style}: 204; 404 if there was none
export const deleteDocTypeStampAction = (ref: string, code: string, style: StampStyle): Promise<ActionResult<void>> => apiRequest<void>(`/api/admin/tenants/${enc(ref)}/document-types/${enc(code)}/stamps/${enc(style)}`, { method: 'DELETE' });
