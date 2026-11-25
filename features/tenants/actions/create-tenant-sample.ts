import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { CreateSampleInput, TenantSample } from '../types';

// POST /api/admin/tenants/{ref}/samples: 201 with its metadata; 409 when the name is taken (PDF ≤ 10 MB)
export const createTenantSampleAction = (ref: string, input: CreateSampleInput): Promise<ActionResult<TenantSample>> => apiRequest<TenantSample>(`/api/admin/tenants/${enc(ref)}/samples`, { method: 'POST', body: input });
