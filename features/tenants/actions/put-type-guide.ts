import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { StampStyle } from '@/features/profiles/types';
import type { TypeGuideResult } from '../types';

// PUT /api/admin/tenants/{ref}/document-types/{code}/guide: the stamp the type is test-signed with
export const putTypeGuideAction = (ref: string, code: string, stampStyle: StampStyle): Promise<ActionResult<TypeGuideResult>> => apiRequest<TypeGuideResult>(`/api/admin/tenants/${enc(ref)}/document-types/${enc(code)}/guide`, { method: 'PUT', body: { stamp_style: stampStyle } });
