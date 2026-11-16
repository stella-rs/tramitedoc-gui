import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { TestTemplatePdf } from '../types';

// GET /api/admin/test-templates/{id}: one template's PDF (base64), for its thumbnail and preview
export const getTestTemplatePdfAction = (templateId: string): Promise<ActionResult<TestTemplatePdf>> => apiRequest<TestTemplatePdf>(`/api/admin/test-templates/${enc(templateId)}`);
