import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { Tenant, UpdateTenantInput } from '../types';

// PATCH /api/admin/tenants/{ref}: name, Zitadel data and active flag
export const updateTenantAction = (ref: string, input: UpdateTenantInput): Promise<ActionResult<Tenant>> => apiRequest<Tenant>(`/api/admin/tenants/${enc(ref)}`, { method: 'PATCH', body: input });
