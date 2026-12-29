import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { SystemLogoList } from '@/features/systems/types';

// PUT /api/admin/tenants/{ref}/logos: the institution's logo, stored for every stamp kind (PNG, ≤ 512 KB, ≤ 2000 px per side)
export const uploadTenantLogoAction = (ref: string, pngBase64: string): Promise<ActionResult<SystemLogoList>> => apiRequest<SystemLogoList>(`/api/admin/tenants/${enc(ref)}/logos`, { method: 'PUT', body: { png_base64: pngBase64 } });
