import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { TenantSamplePdf } from '../types';

// GET /api/admin/tenants/{ref}/samples/{id}: one sample with its PDF (base64)
export const getTenantSampleAction = (ref: string, sampleId: string): Promise<ActionResult<TenantSamplePdf>> => apiRequest<TenantSamplePdf>(`/api/admin/tenants/${enc(ref)}/samples/${enc(sampleId)}`);
