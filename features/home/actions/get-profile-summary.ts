import { apiRequest } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { HomeProfileList } from '../types';

// GET /api/admin/profiles: only what the home counts
export const getProfileSummaryAction = (): Promise<ActionResult<HomeProfileList>> => apiRequest<HomeProfileList>('/api/admin/profiles');
