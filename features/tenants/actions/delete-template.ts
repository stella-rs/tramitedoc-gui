import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';

// DELETE /api/admin/tenants/{ref}/templates/{code}: 204
export const deleteTemplateAction = (ref: string, code: string): Promise<ActionResult<void>> => apiRequest<void>(`/api/admin/tenants/${enc(ref)}/templates/${enc(code)}`, { method: 'DELETE' });
