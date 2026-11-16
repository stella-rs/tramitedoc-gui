import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';

// DELETE /api/admin/profiles/{id}
export const deleteProfileAction = (id: string): Promise<ActionResult<void>> => apiRequest<void>(`/api/admin/profiles/${enc(id)}`, { method: 'DELETE' });
