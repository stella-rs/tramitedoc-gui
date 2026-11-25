import { apiRequest } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { ValidationReport } from '@/features/systems/types';

// POST /api/admin/validate-pdf: the server checks the PDF's signatures (same report as /api/validate)
export const validatePdfAction = (pdfBase64: string): Promise<ActionResult<ValidationReport>> => apiRequest<ValidationReport>('/api/admin/validate-pdf', { method: 'POST', body: { pdf_base64: pdfBase64 } });
