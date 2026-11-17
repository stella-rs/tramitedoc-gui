import { apiRequest } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { TenantList } from '../types';

// GET /api/admin/tenants: every entity, by name
export const getTenantsAction = (): Promise<ActionResult<TenantList>> => apiRequest<TenantList>('/api/admin/tenants');
