'use client';

import { useCallback, useMemo } from 'react';
import type { ActionQueryState } from '@/hooks/types';
import type { ApiKey, SystemLogoKind, SystemLogoList, UseSystemLogosResult } from '../types';
import { useDeleteLogo } from './use-delete-logo';
import { useGetLogoImages } from './use-get-logo-images';
import { useLogoCards } from './use-logo-cards';
import { useUploadLogo } from './use-upload-logo';

// The system's Logos tab: its own logos, and its entity's where it has none (signing: system > entity > default)
export const useSystemLogos = (apiKey: ApiKey, query: ActionQueryState<SystemLogoList | null>): UseSystemLogosResult => {
  const { upload } = useUploadLogo();
  const { remove } = useDeleteLogo();
  const own = useMemo(() => query.data?.logos ?? [], [query.data]);
  const inherited = useMemo(() => query.data?.tenant_logos ?? [], [query.data]);
  const ownImages = useGetLogoImages({ type: 'system', id: apiKey.id }, own);
  const inheritedImages = useGetLogoImages(apiKey.tenant_id ? { type: 'tenant', id: apiKey.tenant_id } : null, inherited);
  const keyId = apiKey.id;

  return useLogoCards({
    query,
    own,
    ownImages,
    inherited,
    inheritedImages,
    locked: apiKey.is_active ? null : 'Este sistema está revocado: sus logos no se pueden cambiar.',
    upload: useCallback((kind: SystemLogoKind, pngBase64: string) => upload(keyId, kind, pngBase64), [upload, keyId]),
    remove: useCallback((kind: SystemLogoKind) => remove(keyId, kind), [remove, keyId]),
  });
};
