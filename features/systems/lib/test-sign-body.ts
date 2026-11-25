import { formatDateTime } from '@/lib/format';
import type { CertificateChoice, CertificateOption, TenantTestCertificate, TestCase, TestSignInput, TestSignResult, TestSubject, TestTemplate } from '../types';

// Choice for the API's built-in test certificate (test CA)
export const BUILTIN_CERTIFICATE: CertificateChoice = 'builtin';

export const BUILTIN_CERTIFICATE_LABEL = 'Certificado interno';

// The entity's test certificates (newest first, as the API lists them), then the built-in one;
// the API only signs with the built-in one when the entity has no test certificate, so it is disabled otherwise
export const certificateOptions = (tenantCerts: TenantTestCertificate[]): CertificateOption[] => [
  ...tenantCerts.map((c) => ({ value: c.id, label: `${c.subject} · vence ${formatDateTime(c.not_after)}` })),
  tenantCerts.length ? { value: BUILTIN_CERTIFICATE, label: `${BUILTIN_CERTIFICATE_LABEL} (solo si la entidad no tiene certificados de prueba)`, disabled: true } : { value: BUILTIN_CERTIFICATE, label: `${BUILTIN_CERTIFICATE_LABEL} (CA de prueba de la API)` },
];

// Default: the entity's newest test certificate, else the built-in one
export const defaultCertificateChoice = (tenantCerts: TenantTestCertificate[]): CertificateChoice => tenantCerts[0]?.id ?? BUILTIN_CERTIFICATE;

// A choice that is not offered (certificate removed, or built-in while the entity has test certificates) falls back to the default
export const validCertificateChoice = (choice: CertificateChoice | null, tenantCerts: TenantTestCertificate[]): CertificateChoice => (choice && tenantCerts.some((c) => c.id === choice) ? choice : defaultCertificateChoice(tenantCerts));

// POST test-sign body: a bundled template or an entity sample, the profile (or style without one) and the certificate
// (an entity certificate by id; the built-in one is never named: the API uses it when the entity has none)
export const testSignBody = (c: TestCase, choice: CertificateChoice): TestSignInput => ({
  ...(c.source === 'tenant' ? { sample_id: c.template } : { template: c.template }),
  profile_id: c.profileId,
  ...(c.profileId === null && c.stampStyle ? { stamp_style: c.stampStyle } : {}),
  ...(choice !== BUILTIN_CERTIFICATE ? { certificate_id: choice } : {}),
});

// Which certificate a run used, from the API's answer ('' on an older API)
export const resultCertificateLabel = (result: TestSignResult | null): string => {
  if (!result?.certificate) return '';
  return result.certificate.source === 'builtin' ? BUILTIN_CERTIFICATE_LABEL : result.certificate.subject;
};

// The guide linked to an entity sample: its profile, else its stamp style without profile (default: firma)
export const sampleSubject = (t: Pick<TestTemplate, 'profile_id' | 'stamp_style'>): TestSubject => (t.profile_id ? { profileId: t.profile_id, stampStyle: null } : { profileId: null, stampStyle: t.stamp_style ?? 'firma' });

export const isTenantTemplate = (t: Pick<TestTemplate, 'source'>): boolean => t.source === 'tenant';
