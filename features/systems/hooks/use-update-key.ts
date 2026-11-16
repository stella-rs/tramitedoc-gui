'use client';

import { useCallback, useState } from 'react';
import { updateKeyAction } from '../actions/update-key';
import type { UpdateKeyInput, UseUpdateKeyResult } from '../types';

export const useUpdateKey = (): UseUpdateKeyResult => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateKey = useCallback(async (id: string, input: UpdateKeyInput): Promise<boolean> => {
    setBusy(true);
    setError(null);
    const result = await updateKeyAction(id, input);
    setBusy(false);
    if (!result.ok) setError(result.message);
    return result.ok;
  }, []);

  const clearError = useCallback((): void => setError(null), []);
  return { updateKey, busy, error, clearError };
};
