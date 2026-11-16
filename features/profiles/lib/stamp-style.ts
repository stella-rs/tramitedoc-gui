import type { SigningProfile, StampKind, StampStyle } from '../types';

// Display order of the stamp styles
export const STAMP_STYLES: StampStyle[] = ['firma', 'visto_bueno', 'solo_logo', 'recibido'];

export const STAMP_STYLE_LABELS: Record<StampStyle, string> = {
  firma: 'Firma digital',
  visto_bueno: 'Visto bueno',
  solo_logo: 'Solo logo',
  recibido: 'Recibido',
};

// What each style draws on the page
export const STAMP_STYLE_HINTS: Record<StampStyle, string> = {
  firma: 'Sello estándar de firma: logo a la izquierda y los datos del firmante.',
  visto_bueno: 'Sello V°B° (apilable): logo arriba y el firmante debajo.',
  solo_logo: 'El sello es solo el logo, sin texto.',
  recibido: 'Sello de recepción: RECIBIDO, la fecha y quién recibe.',
};

export const isStampStyle = (value: unknown): value is StampStyle => typeof value === 'string' && (STAMP_STYLES as string[]).includes(value);

// The profile's stamp style; an older API sends only visto_bueno
export const profileStampStyle = (p: Partial<Pick<SigningProfile, 'stamp_style' | 'visto_bueno'>>): StampStyle => (isStampStyle(p.stamp_style) ? p.stamp_style : p.visto_bueno ? 'visto_bueno' : 'firma');

// Geometry used by the position editor: only V°B° has its own stamp size
export const stampKindOf = (style: StampStyle): StampKind => (style === 'visto_bueno' ? 'visto_bueno' : 'firma');
