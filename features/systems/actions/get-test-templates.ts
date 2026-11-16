import { apiRequest } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { TestTemplateList } from '../types';

// GET /api/admin/test-templates: test PDFs and the test certificate bundled in the API
export const getTestTemplatesAction = (): Promise<ActionResult<TestTemplateList>> => apiRequest<TestTemplateList>('/api/admin/test-templates');
