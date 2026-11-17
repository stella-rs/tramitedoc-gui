import { describe, expect, it } from 'vitest';
import type { Tenant } from '../types';
import { EMPTY_TENANT_FORM, filterTenants, isValidIssuer, normalizeIssuer, parseAudiences, tenantFormProblem, tenantToForm, toCreateTenantInput, toUpdateTenantInput } from './tenant-form';

const tenant = (name: string, extra: Partial<Tenant> = {}): Tenant => ({
  id: `id-${name}`,
  slug: `slug${name.toLowerCase().replace(/\W/g, '')}`,
  name,
  issuer: 'https://auth.test',
  audiences: ['sgd'],
  dni_claim: 'dni',
  is_active: true,
  created_at: '2026-11-17T00:00:00Z',
  updated_at: '2026-11-17T00:00:00Z',
  ...extra,
});

describe('parseAudiences', () => {
  it('splits lines and commas, trims and dedupes', () => {
    expect(parseAudiences(' a \n b, a\n\n c ')).toEqual(['a', 'b', 'c']);
    expect(parseAudiences('  ')).toEqual([]);
  });
});

describe('issuer', () => {
  it('drops the trailing slash and accepts https or local http', () => {
    expect(normalizeIssuer(' https://auth.gra.gob.pe/ ')).toBe('https://auth.gra.gob.pe');
    expect(isValidIssuer('https://auth.gra.gob.pe')).toBe(true);
    expect(isValidIssuer('http://localhost:8080')).toBe(true);
    expect(isValidIssuer('http://auth.gra.gob.pe')).toBe(false);
    expect(isValidIssuer('auth.gra.gob.pe')).toBe(false);
    expect(isValidIssuer('https://')).toBe(false);
  });
});

describe('tenantFormProblem', () => {
  const ok = { ...EMPTY_TENANT_FORM, name: 'GORE', issuer: 'https://auth.test/', audiences: 'sgd' };
  it('requires name, a valid issuer and an audience', () => {
    expect(tenantFormProblem(ok)).toBeNull();
    expect(tenantFormProblem({ ...ok, name: ' ' })).toMatch(/nombre/);
    expect(tenantFormProblem({ ...ok, issuer: 'http://auth.test' })).toMatch(/issuer/);
    expect(tenantFormProblem({ ...ok, audiences: ' , ' })).toMatch(/audiencia/);
  });
});

describe('payloads', () => {
  it('builds create and update bodies from the form', () => {
    const values = { name: ' GORE ', issuer: 'https://auth.test/', audiences: 'b\na', dniClaim: ' ', active: false };
    expect(toCreateTenantInput(values)).toEqual({ name: 'GORE', issuer: 'https://auth.test', audiences: ['b', 'a'], dni_claim: 'dni' });
    expect(toUpdateTenantInput(values).is_active).toBe(false);
  });

  it('round-trips an entity through the form', () => {
    const t = tenant('GORE', { audiences: ['a', 'b'], dni_claim: 'documento' });
    expect(toUpdateTenantInput(tenantToForm(t))).toEqual({ name: 'GORE', issuer: t.issuer, audiences: ['a', 'b'], dni_claim: 'documento', is_active: true });
  });
});

describe('filterTenants', () => {
  it('matches name, slug or issuer ignoring accents, sorted by name', () => {
    const list = [tenant('Municipalidad de Huamanga'), tenant('GORE Ayacucho', { issuer: 'https://auth.regionayacucho.gob.pe' })];
    expect(filterTenants(list, '').map((t) => t.name)).toEqual(['GORE Ayacucho', 'Municipalidad de Huamanga']);
    expect(filterTenants(list, 'HUAMANGÁ').map((t) => t.name)).toEqual(['Municipalidad de Huamanga']);
    expect(filterTenants(list, 'regionayacucho').map((t) => t.name)).toEqual(['GORE Ayacucho']);
  });
});
