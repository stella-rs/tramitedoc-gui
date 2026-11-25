import { keyStatus } from '@/features/systems/lib/key-status';
import type { ApiKey } from '@/features/systems/types';

// An entity's SGD credentials: newest first
export const sortSgdKeys = <T extends Pick<ApiKey, 'created_at' | 'name'>>(keys: T[]): T[] => [...keys].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at) || a.name.localeCompare(b.name));

// The credential "En uso": the newest one that can sign (not revoked, not expired)
export const currentSgdKey = <T extends Pick<ApiKey, 'id' | 'is_active' | 'expires_at' | 'created_at' | 'name'>>(keys: T[], now: Date = new Date()): T | undefined => sortSgdKeys(keys).find((k) => keyStatus(k, now) === 'active');

// Credentials that can sign now
export const usableSgdKeys = <T extends Pick<ApiKey, 'is_active' | 'expires_at' | 'created_at' | 'name'>>(keys: T[], now: Date = new Date()): T[] => sortSgdKeys(keys).filter((k) => keyStatus(k, now) === 'active');

// How a key is named in profiles and audit: "SGD de <entidad>" (plus the key name when the entity has several), else its own name
export const sgdLabels = (keys: Pick<ApiKey, 'id' | 'name' | 'tenant_id'>[], tenantName: (id: string | null | undefined) => string): Map<string, string> => {
  const perTenant = new Map<string, number>();
  for (const k of keys) if (k.tenant_id) perTenant.set(k.tenant_id, (perTenant.get(k.tenant_id) ?? 0) + 1);
  return new Map(
    keys.map((k) => {
      const entity = tenantName(k.tenant_id);
      if (!entity) return [k.id, k.name];
      return [k.id, (perTenant.get(k.tenant_id ?? '') ?? 0) > 1 ? `SGD de ${entity} · ${k.name}` : `SGD de ${entity}`];
    }),
  );
};
