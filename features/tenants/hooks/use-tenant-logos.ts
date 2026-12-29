'use client';

import { useCallback, useMemo, useState } from 'react';
import type { ActionQueryState } from '@/hooks/types';
import { useGetLogoImages } from '@/features/systems/hooks/use-get-logo-images';
import { logoImageKey, validateLogoFile } from '@/features/systems/lib/logos';
import type { SystemLogoList } from '@/features/systems/types';
import { bytesToBase64 } from '@/lib/bytes';
import { pickFile } from '@/lib/pick-pdf';
import type { PickedFile } from '@/lib/types';
import { institutionLogo } from '../lib/institution-logo';
import type { Tenant, UseTenantLogosResult } from '../types';
import { useDeleteTenantLogo } from './use-delete-tenant-logo';
import { useUpdateTenant } from './use-update-tenant';
import { useUploadTenantLogo } from './use-upload-tenant-logo';

// The entity's Logos tab: its one logo (upload, delete, share an old per-stamp one) and the «| Firma Digital» option
export const useTenantLogos = (tenant: Tenant, query: ActionQueryState<SystemLogoList | null>, onTenantChanged: () => void): UseTenantLogosResult => {
  const { upload } = useUploadTenantLogo();
  const { remove } = useDeleteTenantLogo();
  const label = useUpdateTenant();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const { reload } = query;

  const { logo, uniform } = useMemo(() => institutionLogo(query.data?.logos ?? []), [query.data]);
  const images = useGetLogoImages({ type: 'tenant', id: tenant.id }, useMemo(() => (logo ? [logo] : []), [logo]));
  const image = logo ? (images[logoImageKey(logo)] ?? { status: 'loading' as const }) : null;

  const send = async (pngBase64: string): Promise<void> => {
    setBusy(true);
    setError(null);
    const failure = await upload(tenant.id, pngBase64);
    setBusy(false);
    setError(failure);
    if (!failure) reload();
  };

  const pickAndUpload = async (given?: PickedFile): Promise<void> => {
    setError(null);
    let picked;
    try {
      picked = given ?? (await pickFile(['png'], 'Imagen PNG'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo leer el archivo.');
      return;
    }
    if (!picked) return;
    const problem = validateLogoFile(picked.name, picked.bytes);
    if (problem) setError(problem);
    else await send(bytesToBase64(picked.bytes));
  };

  const saveLabel = async (on: boolean): Promise<void> => {
    if (await label.updateTenant(tenant.id, { logo_label: on })) onTenantChanged();
  };

  const confirmDelete = useCallback(async (): Promise<string | null> => {
    const failure = await remove(tenant.id);
    reload();
    return failure;
  }, [remove, tenant.id, reload]);

  const outdated = query.error?.status === 404;
  return {
    card: { kind: 'firma', label: 'la institución', usage: '', logo, origin: logo ? 'own' : 'none', image, busy, error },
    mixed: !!logo && !uniform,
    loading: query.loading,
    loaded: !!query.data,
    outdated,
    error: outdated ? null : query.error,
    // The API refuses logos for a deactivated entity (409)
    locked: tenant.is_active ? null : 'Esta entidad está desactivada: no se le pueden asignar logos. Actívala para cambiarlos.',
    upload: (given): void => void pickAndUpload(given),
    reject: setError,
    useForAll: (): void => {
      if (image?.status === 'ready') void send(image.src.slice(image.src.indexOf(',') + 1));
    },
    label: { value: tenant.logo_label, busy: label.busy, error: label.error, set: (on): void => void saveLabel(on) },
    deleting,
    setDeleting,
    confirmDelete,
  };
};
