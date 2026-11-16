import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { SystemLogo, SystemLogoKind } from '../types';

// PUT /api/admin/keys/{id}/logos/{kind}: stores or replaces the logo (PNG, ≤ 512 KB, ≤ 2000 px per side)
export const uploadLogoAction = (id: string, kind: SystemLogoKind, pngBase64: string): Promise<ActionResult<SystemLogo>> => apiRequest<SystemLogo>(`/api/admin/keys/${enc(id)}/logos/${enc(kind)}`, { method: 'PUT', body: { png_base64: pngBase64 } });
