import { apiRequest } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { CreateTenantInput, Tenant } from '../types';

// POST /api/admin/tenants: registers an entity and its Zitadel
export const createTenantAction = (input: CreateTenantInput): Promise<ActionResult<Tenant>> => apiRequest<Tenant>('/api/admin/tenants', { method: 'POST', body: input });
