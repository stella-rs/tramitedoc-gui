import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';

// DELETE /api/admin/keys/{id}/domains/{domain}
export const removeDomainAction = (id: string, domain: string): Promise<ActionResult<void>> => apiRequest<void>(`/api/admin/keys/${enc(id)}/domains/${enc(domain)}`, { method: 'DELETE' });
