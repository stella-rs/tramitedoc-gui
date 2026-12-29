import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { TypePdfMeta } from '../types';

// PUT /api/admin/tenants/{ref}/templates/{code}/pdf: the PDF the type is test-signed with (422 not a PDF or > 10 MB)
export const putTemplatePdfAction = (ref: string, code: string, pdfBase64: string, filename?: string): Promise<ActionResult<TypePdfMeta>> => apiRequest<TypePdfMeta>(`/api/admin/tenants/${enc(ref)}/templates/${enc(code)}/pdf`, { method: 'PUT', body: { pdf_base64: pdfBase64, filename } });
