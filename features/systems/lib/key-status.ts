import type { ApiKey, KeyStatus } from '../types';

// Revoked beats expired; a key without expiry stays active
export const keyStatus = (key: Pick<ApiKey, 'is_active' | 'expires_at'>, now: Date = new Date()): KeyStatus => {
  if (!key.is_active) return 'revoked';
  if (key.expires_at && new Date(key.expires_at) <= now) return 'expired';
  return 'active';
};

// Active systems first, then by name
export const sortKeys = <T extends Pick<ApiKey, 'is_active' | 'name'>>(keys: T[]): T[] => [...keys].sort((a, b) => Number(b.is_active) - Number(a.is_active) || a.name.localeCompare(b.name));
