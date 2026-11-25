import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { TenantSample, UpdateSampleInput } from '../types';

// PATCH /api/admin/tenants/{ref}/samples/{id}: name, description and linked guide (null clears it)
export const updateTenantSampleAction = (ref: string, sampleId: string, input: UpdateSampleInput): Promise<ActionResult<TenantSample>> => apiRequest<TenantSample>(`/api/admin/tenants/${enc(ref)}/samples/${enc(sampleId)}`, { method: 'PATCH', body: input });
