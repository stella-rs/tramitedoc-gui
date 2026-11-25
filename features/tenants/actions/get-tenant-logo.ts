import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { SystemLogoImage, SystemLogoKind } from '@/features/systems/types';

// GET /api/admin/tenants/{ref}/logos/{kind}: one entity logo with its PNG (404 when that kind has none)
export const getTenantLogoAction = (ref: string, kind: SystemLogoKind): Promise<ActionResult<SystemLogoImage>> => apiRequest<SystemLogoImage>(`/api/admin/tenants/${enc(ref)}/logos/${enc(kind)}`);
