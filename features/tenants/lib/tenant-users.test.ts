import { describe, expect, it } from 'vitest';
import type { ServerCertificate } from '@/features/certificates/types';
import { tenantUserRows } from './tenant-users';

const user = (dni: string, full_name: string) => ({ dni, full_name, updated_at: '2026-12-28T00:00:00Z' });
const cert = (id: string, dni: string, is_test = false) => ({ id, dni, is_test }) as ServerCertificate;
const USERS = [user('11111111', 'PÉREZ LÓPEZ ANA'), user('22222222', 'QUISPE ROJAS LUIS')];

describe('tenantUserRows', () => {
  it('gives each user its real certificates', () => {
    const rows = tenantUserRows(USERS, [cert('a', '11111111'), cert('b', '11111111'), cert('t', '22222222', true), cert('x', '')], '');
    expect(rows.map((r) => r.certificates.map((c) => c.id))).toEqual([['a', 'b'], []]);
  });

  it('searches by DNI or by the words of the name, in any order and without accents', () => {
    const found = (q: string): string[] => tenantUserRows(USERS, [], q).map((r) => r.user.dni);
    expect(found('ana perez')).toEqual(['11111111']);
    expect(found('2222')).toEqual(['22222222']);
    expect(found('nadie')).toEqual([]);
  });
});
