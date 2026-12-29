'use client';

import { useCallback, useState, type FormEvent } from 'react';
import { STAMP_STYLE_LABELS, STAMP_STYLES } from '@/features/profiles/lib/stamp-style';
import type { StampStyle } from '@/features/profiles/types';
import { putDocTypeStampAction } from '../actions/put-doc-type-stamp';
import { sameStampForm, STAMP_CONFLICT, stampDrafts, stampInputFrom, stampSaveError } from '../lib/doc-type-stamps';
import type { PutDocTypeStampInput, StampFormValues, TypeStampsFormInput, UseTypeStampsFormResult } from '../types';
import { useDeleteDocTypeStamp } from './use-delete-doc-type-stamp';
import { useUpdateTenant } from './use-update-tenant';

// Every stamp of one document type, saved together: only what changed is sent, each with the version it read so a change made meanwhile (SGD or another admin) is not overwritten
export const useTypeStampsForm = ({ tenant, row, initialStyle, onChanged, onTenantChanged, onClose }: TypeStampsFormInput): UseTypeStampsFormResult => {
  const [style, setStyle] = useState<StampStyle>(initialStyle);
  const [base, setBase] = useState(row.stamps);
  const [drafts, setDrafts] = useState(() => stampDrafts(row.code, row.stamps));
  const [label, setLabel] = useState(!!tenant.logo_label);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { run: remove } = useDeleteDocTypeStamp();
  const { updateTenantResult } = useUpdateTenant();

  const setValues = useCallback((changes: Partial<StampFormValues>): void => setDrafts((cur) => ({ ...cur, [style]: { ...cur[style], ...changes } })), [style]);

  const fail = (at: StampStyle, message: string): void => {
    setStyle(at);
    setError(message === STAMP_CONFLICT ? message : `${STAMP_STYLE_LABELS[at]}: ${message}`);
  };

  // Sends one style's change; resolves with the error message or null
  const saveStyle = async (s: StampStyle, input: PutDocTypeStampInput | null): Promise<string | null> => {
    if (!input) {
      const failure = await remove(tenant.id, row.code, s);
      if (!failure) setBase((cur) => ({ ...cur, [s]: undefined }));
      return failure;
    }
    const result = await putDocTypeStampAction(tenant.id, row.code, s, input);
    if (!result.ok) return stampSaveError(result);
    setBase((cur) => ({ ...cur, [s]: result.data }));
    return null;
  };

  const submit = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    setError(null);
    const before = stampDrafts(row.code, base);
    const changes: { style: StampStyle; input: PutDocTypeStampInput | null }[] = [];
    for (const s of STAMP_STYLES) {
      if (sameStampForm(before[s], drafts[s])) continue;
      if (!drafts[s].own) {
        changes.push({ style: s, input: null });
        continue;
      }
      const built = stampInputFrom(drafts[s], base[s]?.version);
      if ('error' in built) return fail(s, built.error);
      changes.push({ style: s, input: built.input });
    }

    setBusy(true);
    if (label !== !!tenant.logo_label) {
      const failure = await updateTenantResult(tenant.id, { logo_label: label });
      if (failure) {
        setBusy(false);
        return fail('firma', failure);
      }
      onTenantChanged();
    }
    for (const c of changes) {
      const failure = await saveStyle(c.style, c.input);
      if (failure) {
        setBusy(false);
        // The styles before this one are already stored
        onChanged();
        return fail(c.style, failure);
      }
    }
    setBusy(false);
    if (changes.length) onChanged();
    onClose();
  };

  return { style, setStyle, drafts, values: drafts[style], setValues, label, setLabel, busy, error, conflict: error === STAMP_CONFLICT, submit };
};
