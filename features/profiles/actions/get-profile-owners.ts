import { apiRequest } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { ProfileOwnerList } from '../types';

// GET /api/admin/keys: the systems a profile can belong to
export const getProfileOwnersAction = (): Promise<ActionResult<ProfileOwnerList>> => apiRequest<ProfileOwnerList>('/api/admin/keys');
