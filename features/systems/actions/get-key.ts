import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { ApiKeyDetail } from '../types';

// GET /api/admin/keys/{ref}: by UUID or slug, with its domains
export const getKeyAction = (ref: string): Promise<ActionResult<ApiKeyDetail>> => apiRequest<ApiKeyDetail>(`/api/admin/keys/${enc(ref)}`);
