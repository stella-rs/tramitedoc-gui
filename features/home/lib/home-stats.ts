import type { AuditEntry } from '@/features/audit/types';
import type { HomeCertificate, HomeKey, HomeProfile, SetupStep } from '../types';

const DAY_MS = 86_400_000;
// Certificates expiring within this many days are flagged on the home page
export const EXPIRY_WARNING_DAYS = 30;

// Active and not expired at `now`
export const isKeyActive = (key: HomeKey, now = new Date()): boolean => key.is_active && !(key.expires_at && new Date(key.expires_at) <= now);

export const countActiveKeys = (keys: HomeKey[], now = new Date()): number => keys.filter((k) => isKeyActive(k, now)).length;

// Profiles any system may use (key_id null)
export const countGlobalProfiles = (profiles: HomeProfile[]): number => profiles.filter((p) => !p.key_id).length;

// Usable now: enabled and inside its validity window
export const isCertificateValid = (c: HomeCertificate, now = new Date()): boolean => c.is_active && new Date(c.not_before) <= now && now < new Date(c.not_after);

// Valid certificates, and how many of them expire within EXPIRY_WARNING_DAYS
export const certificateStats = (certs: HomeCertificate[], now = new Date()): { valid: number; expiring: number } => {
  const valid = certs.filter((c) => isCertificateValid(c, now));
  const limit = now.getTime() + EXPIRY_WARNING_DAYS * DAY_MS;
  return { valid: valid.length, expiring: valid.filter((c) => new Date(c.not_after).getTime() <= limit).length };
};

// Share of successful entries, 0–100 (null with no entries)
export const successRate = (entries: AuditEntry[]): number | null => (entries.length ? Math.round((entries.filter((e) => e.success).length / entries.length) * 100) : null);

// Onboarding checklist from what exists already
export const setupSteps = (counts: { systems: number; certificates: number; profiles: number; signatures: number }): SetupStep[] => [
  { id: 'sgd', title: 'Registrar una entidad y su SGD', detail: 'Crea la entidad y, en su pestaña SGD, la credencial (API key) de su sgd-api.', to: '/tenant/', done: counts.systems > 0 },
  { id: 'certificate', title: 'Subir certificados', detail: 'Los .pfx quedan cifrados en Tramitedoc; cada usuario firma con el suyo tras el MFA.', to: '/certificate/', done: counts.certificates > 0 },
  { id: 'profile', title: 'Configurar logos y perfiles', detail: 'Logos en la entidad; posición del sello y páginas en los perfiles de firma.', to: '/profile/', done: counts.profiles > 0 },
  { id: 'sign', title: 'Firmar el primer documento', detail: 'Lanza una prueba desde la entidad o firma desde su SGD.', to: '/audit/', done: counts.signatures > 0 },
];

// "hace 5 min" style, falling back to the date beyond a week
const relative = new Intl.RelativeTimeFormat('es', { numeric: 'auto' });
export const timeAgo = (iso: string, now = new Date()): string => {
  const secs = Math.round((new Date(iso).getTime() - now.getTime()) / 1000);
  if (Number.isNaN(secs)) return iso;
  const abs = Math.abs(secs);
  if (abs < 60) return relative.format(secs, 'second');
  if (abs < 3600) return relative.format(Math.round(secs / 60), 'minute');
  if (abs < 86_400) return relative.format(Math.round(secs / 3600), 'hour');
  return relative.format(Math.round(secs / 86_400), 'day');
};
