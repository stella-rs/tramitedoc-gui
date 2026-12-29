import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { TemplatePdfFile } from '../types';

// GET /api/admin/tenants/{ref}/templates/{code}/pdf: the PDF the API generates from the type's .docx
export const getTemplatePdfAction = (ref: string, code: string): Promise<ActionResult<TemplatePdfFile>> => apiRequest<TemplatePdfFile>(`/api/admin/tenants/${enc(ref)}/templates/${enc(code)}/pdf`);
