import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { TenantSampleList } from '../types';

// GET /api/admin/tenants/{ref}/samples: the entity's sample PDFs (metadata only)
export const getTenantSamplesAction = (ref: string): Promise<ActionResult<TenantSampleList>> => apiRequest<TenantSampleList>(`/api/admin/tenants/${enc(ref)}/samples`);
