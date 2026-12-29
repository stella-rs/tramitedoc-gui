import { LOGO_KINDS } from '@/features/systems/lib/logos';
import type { SystemLogo } from '@/features/systems/types';
import type { InstitutionLogo } from '../types';

// The entity's one logo: the firma stamp's, else the first there is. `uniform`: every stamp has that same image
export const institutionLogo = (logos: SystemLogo[]): InstitutionLogo => {
  const logo = logos.find((l) => l.kind === 'firma') ?? logos[0] ?? null;
  return { logo, uniform: !!logo && LOGO_KINDS.every(({ kind }) => logos.some((l) => l.kind === kind && l.sha256 === logo.sha256)) };
};

// Value and hint of the summary's logo tile
export const institutionLogoSummary = (state: InstitutionLogo | null): { value: string; hint: string } => {
  if (!state) return { value: '—', hint: 'Sin datos de la API' };
  if (!state.logo) return { value: 'Sin logo', hint: 'Se usa el logo por defecto' };
  return state.uniform ? { value: 'Configurado', hint: 'El mismo en todos los sellos' } : { value: 'Distintos', hint: 'Los sellos no usan el mismo logo' };
};
