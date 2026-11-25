'use client';

import { useCallback, useMemo } from 'react';
import { useActionQuery } from '@/hooks/use-action-query';
import type { ActionResult } from '@/lib/api/types';
import { getProfilesAction } from '@/features/profiles/actions/get-profiles';
import type { ProfileList } from '@/features/profiles/types';
import { getKeysAction } from '@/features/systems/actions/get-keys';
import type { ApiKeyList } from '@/features/systems/types';
import { getTenantsAction } from '@/features/tenants/actions/get-tenants';
import { sgdLabels } from '@/features/tenants/lib/sgd-keys';
import type { TenantList } from '@/features/tenants/types';
import { profileGuideOptions } from '../lib/profile-guides';
import type { GuideProfile, UseProfileGuidesResult } from '../types';

const NO_PROFILES: Promise<ActionResult<ProfileList>> = Promise.resolve({ ok: true, data: { profiles: [], total: 0 } });
const NO_KEYS: Promise<ActionResult<ApiKeyList>> = Promise.resolve({ ok: true, data: { keys: [], total: 0 } });
const NO_TENANTS: Promise<ActionResult<TenantList>> = Promise.resolve({ ok: true, data: { tenants: [], total: 0 } });

// Signing profiles to place the stamp with (global + each entity's SGD); loads only with an admin session
export const useProfileGuides = (enabled: boolean): UseProfileGuidesResult => {
  const profiles = useActionQuery(() => (enabled ? getProfilesAction() : NO_PROFILES), [enabled]);
  const keys = useActionQuery(() => (enabled ? getKeysAction() : NO_KEYS), [enabled]);
  const tenants = useActionQuery(() => (enabled ? getTenantsAction() : NO_TENANTS), [enabled]);
  // "SGD de <entidad>" per key, as in the profiles page
  const labels = useMemo(() => {
    const names = new Map((tenants.data?.tenants ?? []).map((t) => [t.id, t.name]));
    return sgdLabels(keys.data?.keys ?? [], (id) => (id ? (names.get(id) ?? '') : ''));
  }, [keys.data, tenants.data]);
  const list = useMemo(() => profiles.data?.profiles ?? [], [profiles.data]);
  const options = useMemo(() => profileGuideOptions(list, (k) => labels.get(k) ?? k), [list, labels]);
  const find = useCallback((id: string): GuideProfile | null => list.find((p) => p.id === id) ?? null, [list]);
  return { options, loading: enabled && profiles.loading && !profiles.data, error: profiles.error, find };
};
