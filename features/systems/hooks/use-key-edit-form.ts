'use client';

import { useCallback, useState, type FormEvent } from 'react';
import { isoToLocalInput, localInputToIso } from '@/lib/format';
import type { ApiKey, KeyFormValues, UseKeyEditFormResult } from '../types';
import { useUpdateKey } from './use-update-key';

const fromKey = (apiKey: ApiKey | null): KeyFormValues => ({ name: apiKey?.name ?? '', checkDomains: apiKey?.check_domains ?? false, requireSigner: apiKey?.require_signer ?? false, expires: isoToLocalInput(apiKey?.expires_at), tenantId: apiKey?.tenant_id ?? '' });

// Edit form of the key being edited (null = closed): the key itself never changes, only its data
export const useKeyEditForm = (apiKey: ApiKey | null, onSaved: () => void, onClose: () => void): UseKeyEditFormResult => {
  const { updateKey, busy, error: apiError, clearError } = useUpdateKey();
  const [values, setAll] = useState<KeyFormValues>(() => fromKey(apiKey));
  const [localError, setLocalError] = useState<string | null>(null);
  const [formFor, setFormFor] = useState<ApiKey | null>(apiKey);

  // Another key (or the dialog reopened): start over from its current values
  if (apiKey !== formFor) {
    setFormFor(apiKey);
    setAll(fromKey(apiKey));
    setLocalError(null);
    clearError();
  }

  const setValues = useCallback((changes: Partial<KeyFormValues>): void => setAll((cur) => ({ ...cur, ...changes })), []);

  const submit = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    if (!apiKey) return;
    const name = values.name.trim();
    if (!name) return setLocalError('El nombre es obligatorio.');
    setLocalError(null);
    // The entity is sent only when it changed, so an API without entities never sees the field
    const tenant = values.tenantId === (apiKey.tenant_id ?? '') ? {} : { tenant_id: values.tenantId || null };
    const saved = await updateKey(apiKey.id, { name, check_domains: values.checkDomains, require_signer: values.requireSigner, expires_at: localInputToIso(values.expires) ?? null, ...tenant });
    if (!saved) return;
    onSaved();
    onClose();
  };

  return { values, setValues, busy, error: localError ?? apiError, submit };
};
