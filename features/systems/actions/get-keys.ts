import { apiRequest } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { ApiKeyList } from '../types';

// GET /api/admin/keys: every system's credential
export const getKeysAction = (): Promise<ActionResult<ApiKeyList>> => apiRequest<ApiKeyList>('/api/admin/keys');
