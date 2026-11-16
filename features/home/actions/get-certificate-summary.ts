import { apiRequest } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { HomeCertificateList } from '../types';

// GET /api/admin/certificates: only what the home counts
export const getCertificateSummaryAction = (): Promise<ActionResult<HomeCertificateList>> => apiRequest<HomeCertificateList>('/api/admin/certificates');
