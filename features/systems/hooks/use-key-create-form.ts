'use client';

import { useCallback, useState, type FormEvent } from 'react';
import { localInputToIso } from '@/lib/format';
import type { CreateKeyResult, KeyFormValues, UseKeyCreateFormResult } from '../types';
import { useCreateKey } from './use-create-key';

const EMPTY: KeyFormValues = { name: '', checkDomains: true, requireSigner: false, expires: '', tenantId: '' };

// New system form: validates the name, builds the payload and keeps the one-time plaintext key
export const useKeyCreateForm = (onCreated: () => void): UseKeyCreateFormResult => {
  const { createKey, busy, error: apiError, clearError } = useCreateKey();
  const [values, setAll] = useState<KeyFormValues>(EMPTY);
  const [localError, setLocalError] = useState<string | null>(null);
  const [result, setResult] = useState<CreateKeyResult | null>(null);

  const setValues = useCallback((changes: Partial<KeyFormValues>): void => setAll((cur) => ({ ...cur, ...changes })), []);

  const reset = useCallback((): void => {
    setAll(EMPTY);
    setLocalError(null);
    clearError();
    setResult(null);
  }, [clearError]);

  const submit = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    const name = values.name.trim();
    if (!name) return setLocalError('El nombre es obligatorio.');
    setLocalError(null);
    const created = await createKey({ name, check_domains: values.checkDomains, require_signer: values.requireSigner, expires_at: localInputToIso(values.expires), ...(values.tenantId ? { tenant_id: values.tenantId } : {}) });
    if (!created) return;
    setResult(created);
    onCreated();
  };

  return { values, setValues, busy, error: localError ?? apiError, result, submit, reset };
};
