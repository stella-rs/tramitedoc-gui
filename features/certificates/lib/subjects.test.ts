import { describe, expect, it } from 'vitest';
import type { ServerCertificate } from '../types';
import { certificateValidity, daysLeft, parseSubjects } from './subjects';

describe('parseSubjects', () => {
  it('splits by line or comma, trims and dedupes', () => expect(parseSubjects(' 1234 ,5678\n\n1234\n ')).toEqual(['1234', '5678']));
  it('empty text is no users', () => expect(parseSubjects('  ')).toEqual([]));
});

describe('daysLeft', () => {
  const now = Date.parse('2026-11-10T00:00:00Z');
  it('counts whole days', () => expect(daysLeft('2026-11-20T12:00:00Z', now)).toBe(10));
  it('is negative when expired', () => expect(daysLeft('2026-11-01T00:00:00Z', now)).toBeLessThan(0));
});

describe('certificateValidity', () => {
  const now = Date.parse('2026-11-10T00:00:00Z');
  const cert = (over: Partial<ServerCertificate>): ServerCertificate => ({ id: '1', name: 'x', subject: '', issuer: '', serial: '', dni: '', not_before: '2026-01-01T00:00:00Z', not_after: '2027-11-10T00:00:00Z', allowed_subjects: [], is_active: true, created_at: '2026-01-01T00:00:00Z', last_used_at: null, ...over });
  it('deactivated wins over dates', () => expect(certificateValidity(cert({ is_active: false, not_after: '2020-01-01T00:00:00Z' }), now).state).toBe('inactive'));
  it('expired, expiring and valid', () => {
    expect(certificateValidity(cert({ not_after: '2026-11-01T00:00:00Z' }), now).state).toBe('expired');
    expect(certificateValidity(cert({ not_after: '2026-11-25T00:00:00Z' }), now)).toEqual({ state: 'expiring', days: 15 });
    expect(certificateValidity(cert({}), now).state).toBe('valid');
  });
});
