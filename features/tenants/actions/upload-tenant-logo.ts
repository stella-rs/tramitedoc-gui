import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { SystemLogo, SystemLogoKind } from '@/features/systems/types';

// PUT /api/admin/tenants/{ref}/logos/{kind}: stores or replaces the entity logo (PNG, ≤ 512 KB, ≤ 2000 px per side)
export const uploadTenantLogoAction = (ref: string, kind: SystemLogoKind, pngBase64: string): Promise<ActionResult<SystemLogo>> => apiRequest<SystemLogo>(`/api/admin/tenants/${enc(ref)}/logos/${enc(kind)}`, { method: 'PUT', body: { png_base64: pngBase64 } });
