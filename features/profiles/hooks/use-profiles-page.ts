'use client';

import { useCallback, useMemo, useState } from 'react';
import { useGetTestTemplatePdfs } from '@/features/systems/hooks/use-get-test-template-pdfs';
import { useSgdLabels } from '@/features/tenants/hooks/use-sgd-labels';
import { pagesSummary, positionSummary } from '../lib/profile-options';
import { sampleTemplateFor } from '../lib/sgd-presets';
import { stampBox } from '../lib/stamp-box';
import { profileStampStyle, STAMP_STYLE_LABELS } from '../lib/stamp-style';
import type { EditorTarget, ProfileRow, SigningProfile, UseProfilesPageResult } from '../types';
import { useDeleteProfile } from './use-delete-profile';
import { useGetProfileOwners } from './use-get-profile-owners';
import { useGetProfiles } from './use-get-profiles';

// Profiles list: scope filter, rows with their owner (the entity's SGD) and summaries, editor and delete state
export const useProfilesPage = (): UseProfilesPageResult => {
  const [scope, setScope] = useState('');
  const owners = useGetProfileOwners();
  const profiles = useGetProfiles(scope || undefined);
  const { remove } = useDeleteProfile();
  const [editor, setEditor] = useState<EditorTarget>(null);
  const [deleting, setDeleting] = useState<SigningProfile | null>(null);
  const [presetsOpen, setPresetsOpen] = useState(false);

  const keys = useMemo(() => owners.data?.keys ?? [], [owners.data]);
  const labelOf = useSgdLabels(keys);
  // Owners named after their entity ("SGD de <entidad>"), by that name
  const ownerList = useMemo(() => keys.map((k) => ({ ...k, name: labelOf(k.id, k.name) })).sort((a, b) => a.name.localeCompare(b.name)), [keys, labelOf]);
  // Each template the listed profiles were made for, fetched once for the thumbnails
  const templateIds = useMemo(() => [...new Set((profiles.data?.profiles ?? []).map((p) => sampleTemplateFor(p.name)).filter((t): t is string => !!t))].sort(), [profiles.data]);
  const pdfs = useGetTestTemplatePdfs(useMemo(() => templateIds.map((id) => ({ id })), [templateIds]));
  const rows = useMemo((): ProfileRow[] => {
    const names = new Map(ownerList.map((k) => [k.id, k.name]));
    const thumbFor = (profile: SigningProfile): ProfileRow['thumb'] => {
      const template = sampleTemplateFor(profile.name);
      const pdf = template ? pdfs[template] : undefined;
      return { bytes: pdf?.status === 'ready' ? pdf.bytes : null, loading: !!template && (!pdf || pdf.status === 'loading'), box: stampBox(profile) };
    };
    return (profiles.data?.profiles ?? []).map((profile) => ({
      profile,
      owner: profile.key_id ? (names.get(profile.key_id) ?? profile.key_id) : null,
      ownerKnown: !profile.key_id || names.has(profile.key_id),
      kind: STAMP_STYLE_LABELS[profileStampStyle(profile)],
      pages: pagesSummary(profile),
      position: positionSummary(profile),
      thumb: thumbFor(profile),
    }));
  }, [profiles.data, ownerList, pdfs]);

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
    // A new profile starts on the owner being shown
    openCreate: (): void => setEditor({ keyId: scope && scope !== 'global' ? scope : null }),
    openEdit: (profile: SigningProfile): void => setEditor({ profile }),
    closeEditor: (): void => setEditor(null),
    deleting,
    askDelete: setDeleting,
    confirmDelete,
    profiles: profiles.data?.profiles ?? [],
    presetsOpen,
    setPresetsOpen,
  };
};
