'use client';

import { useCallback, useState } from 'react';
import { createKeyAction } from '../actions/create-key';
import type { CreateKeyInput, CreateKeyResult, UseCreateKeyResult } from '../types';

export const useCreateKey = (): UseCreateKeyResult => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createKey = useCallback(async (input: CreateKeyInput): Promise<CreateKeyResult | null> => {
    setBusy(true);
    setError(null);
    const result = await createKeyAction(input);
    setBusy(false);
    if (result.ok) return result.data;
    setError(result.message);
    return null;
  }, []);

  const clearError = useCallback((): void => setError(null), []);
  return { createKey, busy, error, clearError };
};
