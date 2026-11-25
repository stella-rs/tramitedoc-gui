'use client';

import { useCallback, useState } from 'react';
import { useDeleteLogo } from '@/features/systems/hooks/use-delete-logo';
import { useGetKey } from '@/features/systems/hooks/use-get-key';
import { useGetLogos } from '@/features/systems/hooks/use-get-logos';
import { countLogos } from '@/features/systems/lib/logos';
import type { ApiKey } from '@/features/systems/types';
import type { UseSgdKeyCardResult } from '../types';

// One SGD credential: its allowed domains and whether it has logos of its own overriding the entity's
export const useSgdKeyCard = (apiKey: ApiKey): UseSgdKeyCardResult => {
  const detail = useGetKey(apiKey.id);
  const logos = useGetLogos(apiKey.id);
  const { remove } = useDeleteLogo();
  const [clearingLogos, setClearingLogos] = useState(false);
  const own = logos.data?.logos;
  const { reload } = logos;

  const clearOwnLogos = useCallback(async (): Promise<string | null> => {
    for (const logo of own ?? []) {
      const failure = await remove(apiKey.id, logo.kind);
      if (failure) {
        reload();
        return failure;
      }
    }
    reload();
    return null;
  }, [own, remove, apiKey.id, reload]);

  return { domains: detail.data?.domains ?? null, ownLogoCount: own ? countLogos(own) : null, clearingLogos, setClearingLogos, clearOwnLogos };
};
