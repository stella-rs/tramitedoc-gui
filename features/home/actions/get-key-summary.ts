import { apiRequest } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { HomeKeyList } from '../types';

// GET /api/admin/keys: only what the home counts
export const getKeySummaryAction = (): Promise<ActionResult<HomeKeyList>> => apiRequest<HomeKeyList>('/api/admin/keys');
