import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { TemplateMeta } from '../types';

// PUT /api/admin/tenants/{ref}/templates/{code}: stores the type's .docx (404 code not in the catalog; 422 invalid or > 10 MB)
export const uploadTemplateAction = (ref: string, code: string, docxBase64: string, filename?: string): Promise<ActionResult<TemplateMeta>> => apiRequest<TemplateMeta>(`/api/admin/tenants/${enc(ref)}/templates/${enc(code)}`, { method: 'PUT', body: { docx_base64: docxBase64, filename } });
