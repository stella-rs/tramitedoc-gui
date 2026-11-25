import { apiRequest } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { TestTemplateList } from '../types';

// GET /api/admin/test-templates: test PDFs and certificate bundled in the API; with `tenant`, also that entity's samples and test certificates
export const getTestTemplatesAction = (tenant?: string): Promise<ActionResult<TestTemplateList>> => apiRequest<TestTemplateList>('/api/admin/test-templates', { query: { tenant } });
