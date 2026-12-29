import { keyStatus } from '@/features/systems/lib/key-status';
import type { ApiKey } from '@/features/systems/types';

// An entity's SGD credentials: newest first
export const sortSgdKeys = <T extends Pick<ApiKey, 'created_at' | 'name'>>(keys: T[]): T[] => [...keys].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at) || a.name.localeCompare(b.name));

// The credential "En uso": the newest one that can sign (not revoked, not expired)
export const currentSgdKey = <T extends Pick<ApiKey, 'id' | 'is_active' | 'expires_at' | 'created_at' | 'name'>>(keys: T[], now: Date = new Date()): T | undefined => sortSgdKeys(keys).find((k) => keyStatus(k, now) === 'active');

// Credentials that can sign now
export const usableSgdKeys = <T extends Pick<ApiKey, 'is_active' | 'expires_at' | 'created_at' | 'name'>>(keys: T[], now: Date = new Date()): T[] => sortSgdKeys(keys).filter((k) => keyStatus(k, now) === 'active');
