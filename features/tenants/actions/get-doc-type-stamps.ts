import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { DocTypeStampList } from '../types';

// GET /api/admin/tenants/{ref}/stamps: the fixed stamp position of each document type and style
export const getDocTypeStampsAction = (ref: string): Promise<ActionResult<DocTypeStampList>> => apiRequest<DocTypeStampList>(`/api/admin/tenants/${enc(ref)}/stamps`);
