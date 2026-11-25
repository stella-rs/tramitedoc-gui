import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { SystemLogoList } from '@/features/systems/types';

// GET /api/admin/tenants/{ref}/logos: metadata of the entity's logos (404 on an API without entity logos)
export const getTenantLogosAction = (ref: string): Promise<ActionResult<SystemLogoList>> => apiRequest<SystemLogoList>(`/api/admin/tenants/${enc(ref)}/logos`);
