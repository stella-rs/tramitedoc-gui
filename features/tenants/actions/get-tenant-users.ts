import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { TenantUserList } from '../types';

// GET /api/admin/tenants/{ref}/users: the active users its SGD sent (404 on an API without users)
export const getTenantUsersAction = (ref: string): Promise<ActionResult<TenantUserList>> => apiRequest<TenantUserList>(`/api/admin/tenants/${enc(ref)}/users`);
