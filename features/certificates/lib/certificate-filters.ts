import type { CertificateFilters, ServerCertificate, ValidityCounts } from '../types';
import { certificateValidity } from './subjects';

export const EMPTY_FILTERS: CertificateFilters = { search: '', status: 'all', tenant: 'all', use: 'all' };

// Lowercase without accents, so "perez" finds "Pérez"
const fold = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

// Name, subject or DNI contains the search text
export const matchesSearch = (c: ServerCertificate, search: string): boolean => {
  const q = fold(search.trim());
  return !q || [c.name, c.subject, c.dni].some((f) => fold(f).includes(q));
};

// 'all', 'none' (no entity) or that entity id
export const matchesTenant = (c: ServerCertificate, tenant: string): boolean => tenant === 'all' || (tenant === 'none' ? !c.tenant_id : c.tenant_id === tenant);

// 'all', only test certificates, or only the ones for real documents
export const matchesUse = (c: ServerCertificate, use: CertificateFilters['use']): boolean => use === 'all' || (use === 'test') === !!c.is_test;

// Filtered by search, status, entity and use, soonest expiry first
export const filterCertificates = (certs: ServerCertificate[], filters: CertificateFilters, now = Date.now()): ServerCertificate[] => certs.filter((c) => (filters.status === 'all' || certificateValidity(c, now).state === filters.status) && matchesTenant(c, filters.tenant) && matchesUse(c, filters.use) && matchesSearch(c, filters.search)).sort((a, b) => Date.parse(a.not_after) - Date.parse(b.not_after) || a.name.localeCompare(b.name));

// How many certificates fall in each status
export const countByValidity = (certs: ServerCertificate[], now = Date.now()): ValidityCounts => {
  const counts: ValidityCounts = { valid: 0, expiring: 0, expired: 0, inactive: 0 };
  for (const c of certs) counts[certificateValidity(c, now).state]++;
  return counts;
};

// Who may sign with the certificate, in words
export const ownerHint = (c: ServerCertificate): string => {
  const n = c.allowed_subjects.length;
  const others = n === 1 ? 'el sujeto permitido' : `los ${n} sujetos permitidos`;
  if (c.dni) return n ? `Lo usa el usuario con DNI ${c.dni} o ${others}` : `Lo usa el usuario con DNI ${c.dni}`;
  return n ? `Sin DNI: lo usa${n === 1 ? '' : 'n'} ${others}` : 'Sin DNI ni sujetos permitidos: nadie puede usarlo';
};

// Certificates for real documents (not test-only), soonest expiry first
export const realCertificates = (certs: ServerCertificate[]): ServerCertificate[] => certs.filter((c) => !c.is_test).sort((a, b) => Date.parse(a.not_after) - Date.parse(b.not_after) || a.name.localeCompare(b.name));

// The entity filter a /certificate/?tenant=<id> link asks for ('all' without one)
export const tenantFilterFromSearch = (search: string): string => new URLSearchParams(search).get('tenant')?.trim() || 'all';

// "Solo pruebas" only counts with an entity (the API requires tenant_id for is_test)
export const effectiveIsTest = (tenantId: string, isTest: boolean): boolean => !!tenantId && isTest;

// is_test to send on edit: only when it changes (an API without the flag never sees it)
export const isTestChange = (c: Pick<ServerCertificate, 'is_test'>, tenantId: string, isTest: boolean): { is_test?: boolean } => {
  const next = effectiveIsTest(tenantId, isTest);
  return next === !!c.is_test ? {} : { is_test: next };
};
