import { apiRequest } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { CreateKeyInput, CreateKeyResult } from '../types';

// POST /api/admin/keys: the plaintext key comes back only in this response
export const createKeyAction = (input: CreateKeyInput): Promise<ActionResult<CreateKeyResult>> => apiRequest<CreateKeyResult>('/api/admin/keys', { method: 'POST', body: input });
