import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { SystemLogoList } from '../types';

// GET /api/admin/keys/{id}/logos: metadata of the system's uploaded logos (404 on an API without logos)
export const getLogosAction = (id: string): Promise<ActionResult<SystemLogoList>> => apiRequest<SystemLogoList>(`/api/admin/keys/${enc(id)}/logos`);
