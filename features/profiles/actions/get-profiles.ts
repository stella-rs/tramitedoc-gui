import { apiRequest } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { ProfileList, ProfileScope } from '../types';

// GET /api/admin/profiles: every profile, the globals ("global") or one system's (key id)
export const getProfilesAction = (scope?: ProfileScope): Promise<ActionResult<ProfileList>> => apiRequest<ProfileList>('/api/admin/profiles', { query: { key_id: scope } });
