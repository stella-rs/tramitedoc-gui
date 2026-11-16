import { describe, expect, it } from 'vitest';
import { countActiveKeys, countGlobalProfiles, isKeyActive } from './home-stats';

describe('home stats', () => {
  const now = new Date('2026-11-10T00:00:00Z');
  it('a key is active when not revoked nor expired', () => {
    expect(isKeyActive({ id: '1', is_active: true }, now)).toBe(true);
    expect(isKeyActive({ id: '2', is_active: false }, now)).toBe(false);
    expect(isKeyActive({ id: '3', is_active: true, expires_at: '2026-11-01T00:00:00Z' }, now)).toBe(false);
    expect(isKeyActive({ id: '4', is_active: true, expires_at: '2027-01-01T00:00:00Z' }, now)).toBe(true);
  });
  it('counts active keys and global profiles', () => {
    expect(countActiveKeys([{ id: '1', is_active: true }, { id: '2', is_active: false }], now)).toBe(1);
    expect(countGlobalProfiles([{ id: 'a', key_id: null }, { id: 'b', key_id: 'k' }])).toBe(1);
  });
});
