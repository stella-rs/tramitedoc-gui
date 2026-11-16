import { apiRequest } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { ProfileInput, SigningProfile } from '../types';

// POST /api/admin/profiles
export const createProfileAction = (input: ProfileInput): Promise<ActionResult<SigningProfile>> => apiRequest<SigningProfile>('/api/admin/profiles', { method: 'POST', body: input });
