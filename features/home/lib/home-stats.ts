import type { HomeKey, HomeProfile } from '../types';

// Active and not expired at `now`
export const isKeyActive = (key: HomeKey, now = new Date()): boolean => key.is_active && !(key.expires_at && new Date(key.expires_at) <= now);

export const countActiveKeys = (keys: HomeKey[], now = new Date()): number => keys.filter((k) => isKeyActive(k, now)).length;

// Profiles any system may use (key_id null)
export const countGlobalProfiles = (profiles: HomeProfile[]): number => profiles.filter((p) => !p.key_id).length;
