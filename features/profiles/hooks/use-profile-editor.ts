'use client';

import { useCallback, useMemo, useState } from 'react';
import { firmaPeruRows } from '../lib/firma-peru';
import { emptyProfile, normalizeProfile, toProfileInput, validateProfile } from '../lib/profile-validation';
import { A4 } from '../lib/stamp-math';
import type { EditorPage, EditorTarget, ProfileErrors, ProfileInput, Size, UseProfileEditorResult } from '../types';
import { useCreateProfile } from './use-create-profile';
import { useUpdateProfile } from './use-update-profile';

const initialForm = (target: EditorTarget): ProfileInput => (target && 'profile' in target ? toProfileInput(target.profile) : emptyProfile(target?.keyId ?? null));

// Profile form: fields, client validation (same rules as the API), Firma Perú equivalence and save
export const useProfileEditor = (target: EditorTarget, onSaved: () => void, onClose: () => void): UseProfileEditorResult => {
  const create = useCreateProfile();
  const update = useUpdateProfile();
  const [form, setForm] = useState<ProfileInput>(() => initialForm(target));
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [page, setPage] = useState<EditorPage>({ size: A4, count: 0 });
  // A new target (another profile, or reopening) resets the form
  const [shownTarget, setShownTarget] = useState(target);
  if (shownTarget !== target) {
    setShownTarget(target);
    if (target) {
      setForm(initialForm(target));
      setErrors({});
      setError(null);
    }
  }
  const editing = target && 'profile' in target ? target.profile : null;

  const patch = useCallback((p: Partial<ProfileInput>): void => setForm((f) => ({ ...f, ...p })), []);
  const onPageSize = useCallback((size: Size, count: number): void => setPage({ size, count }), []);
  const firmaPeru = useMemo(() => firmaPeruRows(form, page.size, page.count), [form, page]);

  const submit = async (): Promise<void> => {
    const found = validateProfile(form);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setError('Revisa los campos marcados.');
      return;
    }
    setBusy(true);
    setError(null);
    const body = normalizeProfile(form);
    const failure = editing ? await update(editing.id, body) : await create(body);
    setBusy(false);
    if (failure) {
      setError(failure);
      return;
    }
    onSaved();
    onClose();
  };

  return { form, errors, error, busy, editing, page, firmaPeru, patch, onPageSize, submit };
};
