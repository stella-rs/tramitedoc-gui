import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';

// DELETE /api/admin/tenants/{ref}/templates/{code}/pdf: 204, back to the PDF generated from the .docx
export const deleteTemplatePdfAction = (ref: string, code: string): Promise<ActionResult<void>> => apiRequest<void>(`/api/admin/tenants/${enc(ref)}/templates/${enc(code)}/pdf`, { method: 'DELETE' });
