import { describe, expect, it } from 'vitest';
import type { AuditEntry } from '@/features/audit/types';
import { certificateStats, countActiveKeys, countGlobalProfiles, isCertificateValid, isKeyActive, setupSteps, successRate, timeAgo } from './home-stats';

describe('home stats', () => {
  const now = new Date('2026-11-10T00:00:00Z');
  it('a key is active when not revoked nor expired', () => {
    expect(isKeyActive({ id: '1', is_active: true }, now)).toBe(true);
    expect(isKeyActive({ id: '2', is_active: false }, now)).toBe(false);
    expect(isKeyActive({ id: '3', is_active: true, expires_at: '2026-11-01T00:00:00Z' }, now)).toBe(false);
    expect(isKeyActive({ id: '4', is_active: true, expires_at: '2027-01-01T00:00:00Z' }, now)).toBe(true);
  });
  it('counts active keys and global profiles', () => {
    expect(
      countActiveKeys(
        [
          { id: '1', is_active: true },
          { id: '2', is_active: false },
        ],
        now,
      ),
    ).toBe(1);
    expect(
      countGlobalProfiles([
        { id: 'a', key_id: null },
        { id: 'b', key_id: 'k' },
      ]),
    ).toBe(1);
  });
  it('counts valid and soon-expiring certificates', () => {
    const cert = (id: string, notAfter: string, active = true) => ({ id, is_active: active, not_before: '2026-01-01T00:00:00Z', not_after: notAfter });
    const certs = [cert('ok', '2027-06-01T00:00:00Z'), cert('soon', '2026-11-20T00:00:00Z'), cert('expired', '2026-11-01T00:00:00Z'), cert('off', '2027-06-01T00:00:00Z', false)];
    expect(isCertificateValid(certs[2], now)).toBe(false);
    expect(certificateStats(certs, now)).toEqual({ valid: 2, expiring: 1 });
  });
  it('computes the success rate', () => {
    const e = (success: boolean) => ({ success }) as AuditEntry;
    expect(successRate([])).toBeNull();
    expect(successRate([e(true), e(true), e(false), e(true)])).toBe(75);
  });
  it('marks setup steps done from counts', () => {
    const steps = setupSteps({ systems: 2, certificates: 0, profiles: 1, signatures: 0 });
    expect(steps.map((s) => s.done)).toEqual([true, false, true, false]);
  });
  it('sends the SGD step to the entities, never to /system', () => {
    const steps = setupSteps({ systems: 0, certificates: 0, profiles: 0, signatures: 0 });
    expect(steps[0].to).toBe('/tenant/');
    expect(steps.some((s) => s.to.startsWith('/system'))).toBe(false);
  });
  it('formats relative times', () => {
    expect(timeAgo('2026-11-09T23:55:00Z', now)).toBe('hace 5 minutos');
    expect(timeAgo('2026-11-07T00:00:00Z', now)).toBe('hace 3 días');
  });
});
