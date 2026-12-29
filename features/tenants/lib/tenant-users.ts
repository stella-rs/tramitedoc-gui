import { fold } from '@/lib/format';
import type { ServerCertificate } from '@/features/certificates/types';
import type { TenantUser, TenantUserRow } from '../types';

// Rows drawn at once: an SGD may have thousands of users, the search finds the rest
export const MAX_USER_ROWS = 200;

// Users whose name or DNI has every word of the search, each with its real certificates
export const tenantUserRows = (users: TenantUser[], certificates: ServerCertificate[], search: string): TenantUserRow[] => {
  const words = fold(search).split(/\s+/).filter(Boolean);
  const byDni = new Map<string, ServerCertificate[]>();
  for (const c of certificates) {
    if (c.dni && !c.is_test) byDni.set(c.dni, [...(byDni.get(c.dni) ?? []), c]);
  }
  return users
    .filter((u) => {
      const text = fold(`${u.full_name} ${u.dni}`);
      return words.every((w) => text.includes(w));
    })
    .map((user) => ({ user, certificates: byDni.get(user.dni) ?? [] }));
};
