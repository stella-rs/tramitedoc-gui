import { apiRequest } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { Health } from '../types';

// GET /api/health: public, no token
export const getHealthAction = (): Promise<ActionResult<Health>> => apiRequest<Health>('/api/health', { anonymous: true });
