import { STAMP_STYLE_LABELS } from '@/features/profiles/lib/stamp-style';
import type { LogoKindInfo, LogoOrigin, ResolvedLogo, SystemLogo, SystemLogoKind } from '../types';

// Same limits as the API (PUT /api/admin/keys/{id}/logos/{kind})
export const MAX_LOGO_BYTES = 512 * 1024;
export const MAX_LOGO_SIDE = 2000;

// Every logo a system can have, in display order, with what it is used for
export const LOGO_KINDS: LogoKindInfo[] = [
  { kind: 'firma', label: STAMP_STYLE_LABELS.firma, usage: 'Sello estándar de firma: el logo va a la izquierda de los datos del firmante.' },
  { kind: 'visto_bueno', label: STAMP_STYLE_LABELS.visto_bueno, usage: 'Sello V°B°: el logo va arriba y el firmante debajo.' },
  { kind: 'solo_logo', label: STAMP_STYLE_LABELS.solo_logo, usage: 'El sello es solo el logo, sin texto.' },
  { kind: 'recibido', label: STAMP_STYLE_LABELS.recibido, usage: 'Sello de recepción con RECIBIDO, la fecha y quién recibe.' },
  { kind: 'membrete', label: 'Membrete', usage: 'Sello del membrete/contador que agrega el endpoint de membrete.' },
];

export const logoKindInfo = (kind: SystemLogoKind): LogoKindInfo => LOGO_KINDS.find((k) => k.kind === kind) ?? { kind, label: kind, usage: '' };

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

// The bytes start with the PNG signature
export const isPng = (bytes: Uint8Array): boolean => bytes.length >= PNG_SIGNATURE.length && PNG_SIGNATURE.every((b, i) => bytes[i] === b);

// Width and height from the IHDR chunk (always first in a PNG); null when it is not there
export const pngDimensions = (bytes: Uint8Array): { width: number; height: number } | null => {
  if (!isPng(bytes) || bytes.length < 24) return null;
  const type = String.fromCharCode(bytes[12], bytes[13], bytes[14], bytes[15]);
  if (type !== 'IHDR') return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return { width: view.getUint32(16), height: view.getUint32(20) };
};

// Why a picked file can't be a logo (Spanish message), or null when it can be uploaded
export const validateLogoFile = (name: string, bytes: Uint8Array): string | null => {
  if (!/\.png$/i.test(name) || !isPng(bytes)) return 'El logo debe ser una imagen PNG.';
  if (bytes.length > MAX_LOGO_BYTES) return `El logo pesa ${Math.ceil(bytes.length / 1024)} KB; el máximo es 512 KB.`;
  const size = pngDimensions(bytes);
  if (!size) return 'El PNG está dañado: no se pudo leer su tamaño.';
  if (size.width > MAX_LOGO_SIDE || size.height > MAX_LOGO_SIDE) return `El logo mide ${size.width}×${size.height} px; el máximo es ${MAX_LOGO_SIDE} px por lado.`;
  return null;
};

// <img> source for a logo's base64 PNG
export const logoSrc = (pngBase64: string): string => `data:image/png;base64,${pngBase64}`;

// Cache key of a logo's image: a new upload changes its hash
export const logoImageKey = (logo: Pick<SystemLogo, 'kind' | 'sha256'>): string => `${logo.kind}:${logo.sha256}`;

// How many of the known kinds have a logo
export const countLogos = (logos: Pick<SystemLogo, 'kind'>[]): number => LOGO_KINDS.filter((k) => logos.some((l) => l.kind === k.kind)).length;

// Hint under the summary's logo count
export const logoCountHint = (count: number | null): string => (count === null ? 'Sin datos de la API' : count >= LOGO_KINDS.length ? 'Todos configurados' : count === 0 ? 'Aún no hay logos' : `Faltan ${LOGO_KINDS.length - count}`);

// Signing order: the system's own logo, else its entity's, else the default
export const resolveLogo = (kind: SystemLogoKind, own: SystemLogo[], inherited: SystemLogo[]): ResolvedLogo => {
  const mine = own.find((l) => l.kind === kind);
  if (mine) return { logo: mine, origin: 'own' };
  const parent = inherited.find((l) => l.kind === kind);
  return parent ? { logo: parent, origin: 'inherited' } : { logo: null, origin: 'none' };
};

// Where a system's stamp logo comes from, for the test results
export const LOGO_ORIGIN_LABELS: Record<LogoOrigin, string> = {
  own: 'Logo del sistema',
  inherited: 'Logo de la entidad',
  none: 'Logo por defecto',
};
