import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { AddDomainResult } from '../types';

// POST /api/admin/keys/{id}/domains: allows .pfx downloads from that domain
export const addDomainAction = (id: string, domain: string): Promise<ActionResult<AddDomainResult>> => apiRequest<AddDomainResult>(`/api/admin/keys/${enc(id)}/domains`, { method: 'POST', body: { domain } });
