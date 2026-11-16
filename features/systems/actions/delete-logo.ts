import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { SystemLogoKind } from '../types';

// DELETE /api/admin/keys/{id}/logos/{kind}: 204; 404 when that kind has no logo
export const deleteLogoAction = (id: string, kind: SystemLogoKind): Promise<ActionResult<void>> => apiRequest<void>(`/api/admin/keys/${enc(id)}/logos/${enc(kind)}`, { method: 'DELETE' });
