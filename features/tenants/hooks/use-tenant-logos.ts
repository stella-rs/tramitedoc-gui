'use client';

import { useCallback, useMemo } from 'react';
import type { ActionQueryState } from '@/hooks/types';
import { useGetLogoImages } from '@/features/systems/hooks/use-get-logo-images';
import { useLogoCards } from '@/features/systems/hooks/use-logo-cards';
import type { SystemLogoKind, SystemLogoList, UseSystemLogosResult } from '@/features/systems/types';
import type { Tenant } from '../types';
import { useDeleteTenantLogo } from './use-delete-tenant-logo';
import { useUploadTenantLogo } from './use-upload-tenant-logo';

const NONE: never[] = [];

// The entity's Logos tab: one card per kind; its systems use these unless they upload their own
export const useTenantLogos = (tenant: Tenant, query: ActionQueryState<SystemLogoList | null>): UseSystemLogosResult => {
  const { upload } = useUploadTenantLogo();
  const { remove } = useDeleteTenantLogo();
  const own = useMemo(() => query.data?.logos ?? [], [query.data]);
  const ownImages = useGetLogoImages({ type: 'tenant', id: tenant.id }, own);
  const id = tenant.id;

  return useLogoCards({
    query,
    own,
    ownImages,
    inherited: NONE,
    inheritedImages: {},
    // The API refuses logos for a deactivated entity (409)
    locked: tenant.is_active ? null : 'Esta entidad está desactivada: no se le pueden asignar logos. Actívala para cambiarlos.',
    upload: useCallback((kind: SystemLogoKind, pngBase64: string) => upload(id, kind, pngBase64), [upload, id]),
    remove: useCallback((kind: SystemLogoKind) => remove(id, kind), [remove, id]),
  });
};
