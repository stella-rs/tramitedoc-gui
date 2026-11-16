import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { ApiKeyDetail, UpdateKeyInput } from '../types';

// PATCH /api/admin/keys/{id}: name, domain check, signer requirement and expiry (the key itself never changes)
export const updateKeyAction = (id: string, input: UpdateKeyInput): Promise<ActionResult<ApiKeyDetail>> => apiRequest<ApiKeyDetail>(`/api/admin/keys/${enc(id)}`, { method: 'PATCH', body: input });
