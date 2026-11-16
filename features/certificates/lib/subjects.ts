import type { CertificateValidity, ServerCertificate } from '../types';

// Allowed users written one per line or comma separated → list without blanks or repeats
export const parseSubjects = (text: string): string[] => [
  ...new Set(
    text
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter(Boolean),
  ),
];

// Days until expiry (negative once expired)
export const daysLeft = (iso: string, now = Date.now()): number => Math.floor((new Date(iso).getTime() - now) / 86_400_000);

// Badge state of a certificate: deactivated, expired, expiring within 30 days or valid
export const certificateValidity = (c: ServerCertificate, now = Date.now()): { state: CertificateValidity; days: number } => {
  const days = daysLeft(c.not_after, now);
  if (!c.is_active) return { state: 'inactive', days };
  if (days < 0) return { state: 'expired', days };
  if (days <= 30) return { state: 'expiring', days };
  return { state: 'valid', days };
};
