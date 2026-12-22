import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { StampStyle } from '@/features/profiles/types';
import type { DocTypeStamp, PutDocTypeStampInput } from '../types';

// PUT /api/admin/tenants/{ref}/document-types/{code}/stamps/{style}: creates or changes it; 409 if `version` is no longer the current one
export const putDocTypeStampAction = (ref: string, code: string, style: StampStyle, input: PutDocTypeStampInput): Promise<ActionResult<DocTypeStamp>> => apiRequest<DocTypeStamp>(`/api/admin/tenants/${enc(ref)}/document-types/${enc(code)}/stamps/${enc(style)}`, { method: 'PUT', body: input });
