'use client';

import { useCallback, useMemo, useState } from 'react';
import { pagesSummary, positionSummary } from '../lib/profile-options';
import { profileStampStyle, STAMP_STYLE_LABELS } from '../lib/stamp-style';
import type { EditorTarget, ProfileRow, SigningProfile, UseProfilesPageResult } from '../types';
import { useDeleteProfile } from './use-delete-profile';
import { useGetProfileOwners } from './use-get-profile-owners';
import { useGetProfiles } from './use-get-profiles';

// Profiles list: scope filter, rows with their system name and summaries, editor and delete state
export const useProfilesPage = (): UseProfilesPageResult => {
  const [scope, setScope] = useState('');
  const owners = useGetProfileOwners();
  const profiles = useGetProfiles(scope || undefined);
  const { remove } = useDeleteProfile();
  const [editor, setEditor] = useState<EditorTarget>(null);
  const [deleting, setDeleting] = useState<SigningProfile | null>(null);

  const ownerList = useMemo(() => owners.data?.keys ?? [], [owners.data]);
  const rows = useMemo((): ProfileRow[] => {
    const names = new Map(ownerList.map((k) => [k.id, k.name]));
    return (profiles.data?.profiles ?? []).map((profile) => ({
      profile,
      owner: profile.key_id ? (names.get(profile.key_id) ?? profile.key_id) : null,
      ownerKnown: !profile.key_id || names.has(profile.key_id),
      kind: STAMP_STYLE_LABELS[profileStampStyle(profile)],
      pages: pagesSummary(profile),
      position: positionSummary(profile),
    }));
  }, [profiles.data, ownerList]);

  const { reload } = profiles;
  const confirmDelete = useCallback(async (): Promise<string | null> => {
    const failure = deleting ? await remove(deleting.id) : null;
    reload();
    return failure;
  }, [deleting, remove, reload]);

  return {
    scope,
    setScope,
    owners: ownerList,
    rows,
    total: profiles.data ? profiles.data.total : null,
    loading: profiles.loading,
    initialLoading: profiles.loading && !profiles.data,
    error: profiles.error ?? owners.error,
    reload,
    editor,
    // A new profile starts on the system being shown
    openCreate: (): void => setEditor({ keyId: scope && scope !== 'global' ? scope : null }),
    openEdit: (profile: SigningProfile): void => setEditor({ profile }),
    closeEditor: (): void => setEditor(null),
    deleting,
    askDelete: setDeleting,
    confirmDelete,
  };
};
