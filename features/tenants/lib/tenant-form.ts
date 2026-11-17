import type { CreateTenantInput, Tenant, TenantFormValues, UpdateTenantInput } from '../types';

export const DEFAULT_DNI_CLAIM = 'dni';

export const EMPTY_TENANT_FORM: TenantFormValues = { name: '', issuer: '', audiences: '', dniClaim: DEFAULT_DNI_CLAIM, active: true };

// Form values of an existing entity
export const tenantToForm = (t: Tenant): TenantFormValues => ({ name: t.name, issuer: t.issuer, audiences: t.audiences.join('\n'), dniClaim: t.dni_claim, active: t.is_active });

// One audience per line or comma, trimmed and without duplicates
export const parseAudiences = (text: string): string[] => [
  ...new Set(
    text
      .split(/[\n,]+/)
      .map((a) => a.trim())
      .filter(Boolean),
  ),
];

// Same rule as the API: https, or http only for localhost; stored without the trailing slash
export const normalizeIssuer = (raw: string): string => raw.trim().replace(/\/+$/, '');

export const isValidIssuer = (issuer: string): boolean => /^https:\/\/[^/\s]+/.test(issuer) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/.test(issuer);

// First problem of the form, in Spanish, or null
export const tenantFormProblem = (values: TenantFormValues): string | null => {
  if (!values.name.trim()) return 'El nombre es obligatorio.';
  if (!isValidIssuer(normalizeIssuer(values.issuer))) return 'El issuer debe ser la URL https:// del Zitadel de la entidad (http solo para localhost).';
  if (!parseAudiences(values.audiences).length) return 'Indica al menos una audiencia: el client id de la app del sistema en el Zitadel de la entidad.';
  return null;
};

export const toCreateTenantInput = (values: TenantFormValues): CreateTenantInput => ({
  name: values.name.trim(),
  issuer: normalizeIssuer(values.issuer),
  audiences: parseAudiences(values.audiences),
  dni_claim: values.dniClaim.trim() || DEFAULT_DNI_CLAIM,
});

export const toUpdateTenantInput = (values: TenantFormValues): UpdateTenantInput => ({ ...toCreateTenantInput(values), is_active: values.active });

// Lowercase without accents, so "huamanga" finds "Huamanga"
const fold = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

// Name, slug or issuer contains the search text; by name
export const filterTenants = (tenants: Tenant[], search: string): Tenant[] => {
  const q = fold(search.trim());
  return tenants.filter((t) => !q || [t.name, t.slug, t.issuer].some((f) => fold(f).includes(q))).sort((a, b) => a.name.localeCompare(b.name));
};
