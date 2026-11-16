import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';

// DELETE /api/admin/keys/{id}: revokes the key, cannot be undone
export const revokeKeyAction = (id: string): Promise<ActionResult<void>> => apiRequest<void>(`/api/admin/keys/${enc(id)}`, { method: 'DELETE' });
