import { describe, expect, it } from 'vitest';
import type { TenantTestCertificate, TestSignResult } from '../types';
import { BUILTIN_CERTIFICATE, certificateOptions, defaultCertificateChoice, resultCertificateLabel, sampleSubject, testSignBody, validCertificateChoice } from './test-sign-body';

const certs: TenantTestCertificate[] = [
  { id: 'c-new', subject: 'CN=PRUEBA NUEVA', not_after: '2027-01-01T00:00:00Z' },
  { id: 'c-old', subject: 'CN=PRUEBA VIEJA', not_after: '2026-12-01T00:00:00Z' },
];

describe('certificate choice', () => {
  it('defaults to the newest entity certificate, else the built-in one', () => {
    expect(defaultCertificateChoice(certs)).toBe('c-new');
    expect(defaultCertificateChoice([])).toBe(BUILTIN_CERTIFICATE);
  });

  it('lists the entity certificates before the built-in one', () => {
    expect(certificateOptions(certs).map((o) => o.value)).toEqual(['c-new', 'c-old', BUILTIN_CERTIFICATE]);
    // The API signs with the built-in one only when the entity has none
    expect(certificateOptions(certs)[2].disabled).toBe(true);
    expect(certificateOptions([])[0].disabled).toBeUndefined();
  });

  it('drops a choice that is no longer offered', () => {
    expect(validCertificateChoice('c-old', certs)).toBe('c-old');
    expect(validCertificateChoice(BUILTIN_CERTIFICATE, certs)).toBe('c-new');
    expect(validCertificateChoice(BUILTIN_CERTIFICATE, [])).toBe(BUILTIN_CERTIFICATE);
    expect(validCertificateChoice('gone', certs)).toBe('c-new');
    expect(validCertificateChoice(null, [])).toBe(BUILTIN_CERTIFICATE);
  });
});

describe('testSignBody', () => {
  it('sends a bundled template by id', () => {
    expect(testSignBody({ template: 'sgd-oficio', profileId: 'p1', stampStyle: null }, 'c-new')).toEqual({ template: 'sgd-oficio', profile_id: 'p1', certificate_id: 'c-new' });
  });

  it('sends an entity sample as sample_id, with the style when there is no profile', () => {
    expect(testSignBody({ template: 'uuid-1', source: 'tenant', profileId: null, stampStyle: 'recibido' }, 'c-old')).toEqual({ sample_id: 'uuid-1', profile_id: null, stamp_style: 'recibido', certificate_id: 'c-old' });
  });

  it('never names the built-in certificate (the API uses it when the entity has none)', () => {
    expect(testSignBody({ template: 'a4-1p', profileId: null, stampStyle: 'firma' }, BUILTIN_CERTIFICATE)).toEqual({ template: 'a4-1p', profile_id: null, stamp_style: 'firma' });
  });
});

describe('sampleSubject', () => {
  it('signs with the linked profile, else the linked style, else firma', () => {
    expect(sampleSubject({ profile_id: 'p1', stamp_style: null })).toEqual({ profileId: 'p1', stampStyle: null });
    expect(sampleSubject({ profile_id: null, stamp_style: 'visto_bueno' })).toEqual({ profileId: null, stampStyle: 'visto_bueno' });
    expect(sampleSubject({})).toEqual({ profileId: null, stampStyle: 'firma' });
  });
});

describe('resultCertificateLabel', () => {
  const base = { certificate: undefined } as unknown as TestSignResult;
  it('names the certificate the API used', () => {
    expect(resultCertificateLabel({ ...base, certificate: { id: 'x', subject: 'CN=A', source: 'builtin' } })).toBe('Certificado interno');
    expect(resultCertificateLabel({ ...base, certificate: { id: 'c', subject: 'CN=PRUEBA', source: 'tenant' } })).toBe('CN=PRUEBA');
    expect(resultCertificateLabel(base)).toBe('');
    expect(resultCertificateLabel(null)).toBe('');
  });
});
