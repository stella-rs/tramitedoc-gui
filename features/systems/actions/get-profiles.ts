import { apiRequest } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { SystemProfileList } from '../types';

// GET /api/admin/profiles: every signing profile (the tests section keeps the system's own and the global ones)
export const getProfilesAction = (): Promise<ActionResult<SystemProfileList>> => apiRequest<SystemProfileList>('/api/admin/profiles');
