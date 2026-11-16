import { describe, expect, it } from 'vitest';
import { keyStatus, sortKeys } from './key-status';

describe('keyStatus', () => {
  const now = new Date('2026-11-13T12:00:00Z');

  it('reports revoked, expired and active keys', () => {
    expect(keyStatus({ is_active: false, expires_at: null }, now)).toBe('revoked');
    expect(keyStatus({ is_active: true, expires_at: '2026-11-01T00:00:00Z' }, now)).toBe('expired');
    expect(keyStatus({ is_active: true, expires_at: '2027-01-01T00:00:00Z' }, now)).toBe('active');
    expect(keyStatus({ is_active: true, expires_at: null }, now)).toBe('active');
  });
});

describe('sortKeys', () => {
  it('puts active systems first, then sorts by name', () => {
    const sorted = sortKeys([
      { name: 'b', is_active: false },
      { name: 'z', is_active: true },
      { name: 'a', is_active: true },
    ]);
    expect(sorted.map((k) => k.name)).toEqual(['a', 'z', 'b']);
  });
});
