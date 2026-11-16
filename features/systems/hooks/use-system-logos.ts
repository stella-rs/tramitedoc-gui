'use client';

import { useCallback, useMemo, useState } from 'react';
import type { ActionQueryState } from '@/hooks/types';
import { bytesToBase64 } from '@/lib/bytes';
import { pickFile } from '@/lib/pick-pdf';
import type { PickedFile } from '@/lib/types';
import { LOGO_KINDS, logoImageKey, logoKindInfo, validateLogoFile } from '../lib/logos';
import type { ApiKey, LogoCardData, SystemLogoKind, SystemLogoList, UseSystemLogosResult } from '../types';
import { useDeleteLogo } from './use-delete-logo';
import { useGetLogoImages } from './use-get-logo-images';
import { useUploadLogo } from './use-upload-logo';

// The Logos tab: one card per kind, PNG pick + client validation + upload, and delete with confirmation
export const useSystemLogos = (apiKey: ApiKey, query: ActionQueryState<SystemLogoList | null>): UseSystemLogosResult => {
  const { upload } = useUploadLogo();
  const { remove } = useDeleteLogo();
  const [busy, setBusy] = useState<SystemLogoKind | null>(null);
  const [errors, setErrors] = useState<Partial<Record<SystemLogoKind, string>>>({});
  const [deleting, setDeleting] = useState<SystemLogoKind | null>(null);
  const logos = useMemo(() => query.data?.logos ?? [], [query.data]);
  const images = useGetLogoImages(apiKey.id, logos);
  const { reload } = query;

  const setError = (kind: SystemLogoKind, error: string | null): void => setErrors((cur) => ({ ...cur, [kind]: error ?? undefined }));

  const pickAndUpload = async (kind: SystemLogoKind, given?: PickedFile): Promise<void> => {
    setError(kind, null);
    let picked;
    try {
      picked = given ?? (await pickFile(['png'], 'Imagen PNG'));
    } catch (err) {
      setError(kind, err instanceof Error ? err.message : 'No se pudo leer el archivo.');
      return;
    }
    if (!picked) return;
    const problem = validateLogoFile(picked.name, picked.bytes);
    if (problem) {
      setError(kind, problem);
      return;
    }
    setBusy(kind);
    const failure = await upload(apiKey.id, kind, bytesToBase64(picked.bytes));
    setBusy(null);
    setError(kind, failure);
    if (!failure) reload();
  };

  const confirmDelete = useCallback(async (): Promise<string | null> => {
    if (!deleting) return null;
    const failure = await remove(apiKey.id, deleting);
    reload();
    return failure;
  }, [deleting, remove, apiKey.id, reload]);

  const cards: LogoCardData[] = LOGO_KINDS.map((info) => {
    const logo = logos.find((l) => l.kind === info.kind) ?? null;
    return { ...info, logo, image: logo ? (images[logoImageKey(logo)] ?? { status: 'loading' }) : null, busy: busy === info.kind, error: errors[info.kind] ?? null };
  });

  const outdated = query.error?.status === 404;

  return {
    cards,
    loading: query.loading,
    loaded: !!query.data,
    outdated,
    error: outdated ? null : query.error,
    revoked: !apiKey.is_active,
    upload: (kind: SystemLogoKind, given?: PickedFile): void => void pickAndUpload(kind, given),
    reject: (kind: SystemLogoKind, message: string): void => setError(kind, message),
    askDelete: setDeleting,
    deleting: deleting ? logoKindInfo(deleting) : null,
    cancelDelete: (): void => setDeleting(null),
    confirmDelete,
  };
};
