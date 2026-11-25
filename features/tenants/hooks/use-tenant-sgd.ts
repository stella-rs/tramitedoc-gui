'use client';

import { useCallback, useState } from 'react';
import { useRevokeKey } from '@/features/systems/hooks/use-revoke-key';
import type { ApiKey } from '@/features/systems/types';
import { currentSgdKey, sortSgdKeys } from '../lib/sgd-keys';
import type { UseTenantSgdResult } from '../types';

// SGD tab: the entity's credentials (newest first, the one in use marked) and the create/edit/domains/revoke dialogs
export const useTenantSgd = (keys: ApiKey[], onChanged: () => void): UseTenantSgdResult => {
  const { revokeKey } = useRevokeKey();
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<ApiKey | null>(null);
  const [domainsOf, setDomainsOf] = useState<ApiKey | null>(null);
  const [revoking, setRevoking] = useState<ApiKey | null>(null);

  const confirmRevoke = useCallback(async (): Promise<string | null> => {
    const failure = revoking ? await revokeKey(revoking.id) : null;
    onChanged();
    return failure;
  }, [revoking, revokeKey, onChanged]);

  return {
    keys: sortSgdKeys(keys),
    currentId: currentSgdKey(keys)?.id ?? null,
    creating,
    setCreating,
    editing,
    setEditing,
    domainsOf,
    setDomainsOf,
    closeDomains: (): void => {
      setDomainsOf(null);
      onChanged();
    },
    revoking,
    setRevoking,
    confirmRevoke,
  };
};
