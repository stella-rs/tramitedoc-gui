'use client';

import { useCallback, useState } from 'react';
import { updateCertificateAction } from '../actions/update-certificate';
import { parseSubjects } from '../lib/subjects';
import type { EditCertificateForm, UseUpdateCertificateResult } from '../types';

// Validates the edit form and saves name, allowed users and active flag
export const useUpdateCertificate = (): UseUpdateCertificateResult => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = useCallback(async (id: string, form: EditCertificateForm): Promise<boolean> => {
    const name = form.name.trim();
    if (!name) {
      setError('El nombre es obligatorio.');
      return false;
    }
    setBusy(true);
    setError(null);
    const result = await updateCertificateAction(id, { name, allowed_subjects: parseSubjects(form.subjects), is_active: form.active });
    setBusy(false);
    if (!result.ok) setError(result.message);
    return result.ok;
  }, []);

  const reset = useCallback((): void => setError(null), []);
  return { busy, error, update, reset };
};
