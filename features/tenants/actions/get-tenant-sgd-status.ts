import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { SgdStatusList } from '../types';

// GET /api/admin/tenants/{ref}/sgd-status: what each SGD credential of the entity last reported (newest first)
export const getTenantSgdStatusAction = (ref: string): Promise<ActionResult<SgdStatusList>> => apiRequest<SgdStatusList>(`/api/admin/tenants/${enc(ref)}/sgd-status`);
