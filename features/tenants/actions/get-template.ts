import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { TemplateFile } from '../types';

// GET /api/admin/tenants/{ref}/templates/{code}: the type's .docx (base64) and its metadata
export const getTemplateAction = (ref: string, code: string): Promise<ActionResult<TemplateFile>> => apiRequest<TemplateFile>(`/api/admin/tenants/${enc(ref)}/templates/${enc(code)}`);
