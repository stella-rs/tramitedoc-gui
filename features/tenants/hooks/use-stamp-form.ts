'use client';

import { useCallback, useState, type FormEvent } from 'react';
import { putDocTypeStampAction } from '../actions/put-doc-type-stamp';
import { emptyStampForm, STAMP_CONFLICT, stampFormFrom, stampInputFrom, stampSaveError } from '../lib/doc-type-stamps';
import type { DocTypeStamp, StampFormValues, UseStampFormResult } from '../types';

const fromStamp = (stamp: DocTypeStamp | null): StampFormValues => (stamp ? stampFormFrom(stamp) : emptyStampForm());

// New (stamp = null) or edit form of a type's stamp; sends the version it read so a change made meanwhile (SGD or another admin) is not overwritten
export const useStampForm = (tenantId: string, stamp: DocTypeStamp | null, existing: DocTypeStamp[], open: boolean, onSaved: () => void): UseStampFormResult => {
  const [values, setAll] = useState<StampFormValues>(() => fromStamp(stamp));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formFor, setFormFor] = useState<{ stamp: DocTypeStamp | null; open: boolean }>({ stamp, open });

  // Another stamp (or the dialog reopened): start over
  if (formFor.stamp !== stamp || formFor.open !== open) {
    setFormFor({ stamp, open });
    setAll(fromStamp(stamp));
    setError(null);
  }

  const setValues = useCallback((changes: Partial<StampFormValues>): void => setAll((cur) => ({ ...cur, ...changes })), []);

  const submit = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    // A new one for a type and style that already has a position would overwrite it without a version
    if (!stamp && existing.some((s) => s.code === values.code && s.stamp_style === values.style)) {
      setError('Ese tipo ya tiene una posición para este estilo: edítala desde la lista.');
      return;
    }
    const built = stampInputFrom(values, stamp?.version);
    if ('error' in built) {
      setError(built.error);
      return;
    }
    setBusy(true);
    setError(null);
    const result = await putDocTypeStampAction(tenantId, values.code, values.style, built.input);
    setBusy(false);
    if (result.ok) onSaved();
    else setError(stampSaveError(result));
  };

  return { values, setValues, busy, error, conflict: error === STAMP_CONFLICT, submit };
};
