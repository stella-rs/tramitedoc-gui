import { describe, expect, it } from 'vitest';
import type { ServerCertificate } from '../types';
import { EMPTY_FILTERS, countByValidity, effectiveIsTest, realCertificates, tenantFilterFromSearch, filterCertificates, isTestChange, matchesSearch, matchesTenant, matchesUse, ownerHint } from './certificate-filters';

const now = Date.parse('2026-11-10T00:00:00Z');
const cert = (over: Partial<ServerCertificate>): ServerCertificate => ({ id: '1', name: 'x', subject: '', issuer: '', serial: '', dni: '', not_before: '2026-01-01T00:00:00Z', not_after: '2027-11-10T00:00:00Z', allowed_subjects: [], is_active: true, created_at: '2026-01-01T00:00:00Z', last_used_at: null, ...over });

const juan = cert({ id: 'j', name: 'Firma de Juan Pérez', subject: 'CN=PEREZ JUAN', dni: '12345678', not_after: '2026-11-25T00:00:00Z' });
const ana = cert({ id: 'a', name: 'Ana', subject: 'CN=ANA LÓPEZ', dni: '87654321', not_after: '2027-06-01T00:00:00Z' });
const old = cert({ id: 'o', name: 'Vieja', dni: '11111111', not_after: '2026-01-01T00:00:00Z' });
const off = cert({ id: 'd', name: 'Apagada', dni: '22222222', is_active: false, not_after: '2028-01-01T00:00:00Z' });
const all = [ana, off, juan, old];

describe('matchesSearch', () => {
  it('matches name, subject and DNI ignoring case and accents', () => {
    expect(matchesSearch(juan, 'perez')).toBe(true);
    expect(matchesSearch(ana, 'lopez')).toBe(true);
    expect(matchesSearch(ana, '8765')).toBe(true);
    expect(matchesSearch(ana, 'juan')).toBe(false);
  });
  it('blank search matches everything', () => expect(matchesSearch(ana, '  ')).toBe(true));
});

describe('filterCertificates', () => {
  it('sorts by expiry, soonest first', () => expect(filterCertificates(all, EMPTY_FILTERS, now).map((c) => c.id)).toEqual(['o', 'j', 'a', 'd']));
  it('filters by status bucket', () => {
    const ids = (status: (typeof EMPTY_FILTERS)['status']): string[] => filterCertificates(all, { ...EMPTY_FILTERS, status }, now).map((c) => c.id);
    expect(ids('valid')).toEqual(['a']);
    expect(ids('expiring')).toEqual(['j']);
    expect(ids('expired')).toEqual(['o']);
    expect(ids('inactive')).toEqual(['d']);
  });
  it('combines search and status', () => expect(filterCertificates(all, { ...EMPTY_FILTERS, search: '1234', status: 'valid' }, now)).toEqual([]));
  it('filters by entity', () => {
    const gra = cert({ id: 'g', tenant_id: 't-gra' });
    expect(matchesTenant(gra, 'all')).toBe(true);
    expect(matchesTenant(gra, 't-gra')).toBe(true);
    expect(matchesTenant(gra, 'none')).toBe(false);
    expect(matchesTenant(ana, 'none')).toBe(true);
    expect(filterCertificates([gra, ana], { ...EMPTY_FILTERS, tenant: 't-gra' }, now).map((c) => c.id)).toEqual(['g']);
  });
});

describe('countByValidity', () => {
  it('counts every bucket', () => expect(countByValidity(all, now)).toEqual({ valid: 1, expiring: 1, expired: 1, inactive: 1 }));
});

describe('ownerHint', () => {
  it('owner by DNI, with or without allowed subjects', () => {
    expect(ownerHint(juan)).toBe('Lo usa el usuario con DNI 12345678');
    expect(ownerHint({ ...juan, allowed_subjects: ['u1', 'u2'] })).toBe('Lo usa el usuario con DNI 12345678 o los 2 sujetos permitidos');
  });
  it('without DNI', () => {
    expect(ownerHint(cert({ allowed_subjects: ['u1'] }))).toBe('Sin DNI: lo usa el sujeto permitido');
    expect(ownerHint(cert({ allowed_subjects: ['u1', 'u2'] }))).toBe('Sin DNI: lo usan los 2 sujetos permitidos');
    expect(ownerHint(cert({}))).toBe('Sin DNI ni sujetos permitidos: nadie puede usarlo');
  });
});

describe('test certificates', () => {
  const test = cert({ id: 't', tenant_id: 'e1', is_test: true });

  it('filters by use: test only, real only or all', () => {
    expect(matchesUse(test, 'test')).toBe(true);
    expect(matchesUse(test, 'real')).toBe(false);
    expect(matchesUse(ana, 'real')).toBe(true);
    expect(matchesUse(ana, 'test')).toBe(false);
    expect(filterCertificates([ana, test], { ...EMPTY_FILTERS, use: 'test' }, now).map((c) => c.id)).toEqual(['t']);
  });

  it('only marks a certificate as test when it has an entity', () => {
    expect(effectiveIsTest('e1', true)).toBe(true);
    expect(effectiveIsTest('', true)).toBe(false);
    expect(effectiveIsTest('e1', false)).toBe(false);
  });

  it('sends is_test on edit only when it changes', () => {
    expect(isTestChange(test, 'e1', true)).toEqual({});
    expect(isTestChange(test, 'e1', false)).toEqual({ is_test: false });
    expect(isTestChange(test, '', true)).toEqual({ is_test: false });
    expect(isTestChange(ana, 'e1', true)).toEqual({ is_test: true });
    expect(isTestChange(ana, '', false)).toEqual({});
  });
});

describe('entity certificates', () => {
  it('lists only the real ones, soonest expiry first', () => {
    const test = cert({ id: 't', is_test: true, not_after: '2026-11-11T00:00:00Z' });
    expect(realCertificates([ana, test, juan]).map((c) => c.id)).toEqual(['j', 'a']);
  });

  it('reads the entity filter from ?tenant=', () => {
    expect(tenantFilterFromSearch('?tenant=uuid-1')).toBe('uuid-1');
    expect(tenantFilterFromSearch('')).toBe('all');
    expect(tenantFilterFromSearch('?tenant=')).toBe('all');
  });
});
