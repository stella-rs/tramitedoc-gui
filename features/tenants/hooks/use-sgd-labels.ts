'use client';

import { useCallback, useMemo } from 'react';
import type { ApiKey } from '@/features/systems/types';
import { sgdLabels } from '../lib/sgd-keys';
import { useTenantOptions } from './use-tenant-options';

// "SGD de <entidad>" for a key id; `fallback` (e.g. the audit's key name) when the key is unknown
export const useSgdLabels = (keys: Pick<ApiKey, 'id' | 'name' | 'tenant_id'>[]): ((id: string | null | undefined, fallback?: string | null) => string) => {
  const { nameOf } = useTenantOptions();
  const labels = useMemo(() => sgdLabels(keys, nameOf), [keys, nameOf]);
  return useCallback((id: string | null | undefined, fallback?: string | null): string => (id ? labels.get(id) : undefined) ?? fallback ?? id ?? '', [labels]);
};
