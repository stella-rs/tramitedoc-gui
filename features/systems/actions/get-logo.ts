import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { SystemLogoImage, SystemLogoKind } from '../types';

// GET /api/admin/keys/{id}/logos/{kind}: one logo with its PNG (404 when that kind has none)
export const getLogoAction = (id: string, kind: SystemLogoKind): Promise<ActionResult<SystemLogoImage>> => apiRequest<SystemLogoImage>(`/api/admin/keys/${enc(id)}/logos/${enc(kind)}`);
