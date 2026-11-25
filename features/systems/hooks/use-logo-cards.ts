'use client';

import { useCallback, useState } from 'react';
import { bytesToBase64 } from '@/lib/bytes';
import { pickFile } from '@/lib/pick-pdf';
import type { PickedFile } from '@/lib/types';
import { LOGO_KINDS, logoImageKey, logoKindInfo, resolveLogo, validateLogoFile } from '../lib/logos';
import type { LogoCardData, SystemLogoKind, UseLogoCardsOptions, UseSystemLogosResult } from '../types';

// Logo cards of a system or an entity: one per kind (own logo, else inherited), PNG pick + validation + upload, delete with confirmation
export const useLogoCards = ({ query, own, ownImages, inherited, inheritedImages, locked, upload, remove }: UseLogoCardsOptions): UseSystemLogosResult => {
  const [busy, setBusy] = useState<SystemLogoKind | null>(null);
  const [errors, setErrors] = useState<Partial<Record<SystemLogoKind, string>>>({});
  const [deleting, setDeleting] = useState<SystemLogoKind | null>(null);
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
    const failure = await upload(kind, bytesToBase64(picked.bytes));
    setBusy(null);
    setError(kind, failure);
    if (!failure) reload();
  };

  const confirmDelete = useCallback(async (): Promise<string | null> => {
    if (!deleting) return null;
    const failure = await remove(deleting);
    reload();
    return failure;
  }, [deleting, remove, reload]);

  const cards: LogoCardData[] = LOGO_KINDS.map((info) => {
    const { logo, origin } = resolveLogo(info.kind, own, inherited);
    const images = origin === 'inherited' ? inheritedImages : ownImages;
    return { ...info, logo, origin, image: logo ? (images[logoImageKey(logo)] ?? { status: 'loading' }) : null, busy: busy === info.kind, error: errors[info.kind] ?? null };
  });

  const outdated = query.error?.status === 404;

  return {
    cards,
    loading: query.loading,
    loaded: !!query.data,
    outdated,
    error: outdated ? null : query.error,
    locked,
    upload: (kind: SystemLogoKind, given?: PickedFile): void => void pickAndUpload(kind, given),
    reject: (kind: SystemLogoKind, message: string): void => setError(kind, message),
    askDelete: setDeleting,
    deleting: deleting ? { ...logoKindInfo(deleting), fallback: inherited.some((l) => l.kind === deleting) ? 'inherited' : 'none' } : null,
    cancelDelete: (): void => setDeleting(null),
    confirmDelete,
  };
};
