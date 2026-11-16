import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { ProfileUpdate, SigningProfile } from '../types';

// PATCH /api/admin/profiles/{id}
export const updateProfileAction = (id: string, input: ProfileUpdate): Promise<ActionResult<SigningProfile>> => apiRequest<SigningProfile>(`/api/admin/profiles/${enc(id)}`, { method: 'PATCH', body: input });
