import { apiRequest } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { TestSignPdfInput, TestSignPdfResult } from '../types';

// POST /api/admin/test-sign-pdf: signs any PDF with a test certificate (no legal value) to check the stamp
export const testSignPdfAction = (input: TestSignPdfInput): Promise<ActionResult<TestSignPdfResult>> => apiRequest<TestSignPdfResult>('/api/admin/test-sign-pdf', { method: 'POST', body: input });
