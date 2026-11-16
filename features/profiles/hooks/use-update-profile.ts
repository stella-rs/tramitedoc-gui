'use client';

import { useCallback } from 'react';
import { updateProfileAction } from '../actions/update-profile';
import type { ProfileUpdate } from '../types';

// Resolves with an error message, or null when saved
export const useUpdateProfile = (): ((id: string, input: ProfileUpdate) => Promise<string | null>) =>
  useCallback(async (id: string, input: ProfileUpdate): Promise<string | null> => {
    const result = await updateProfileAction(id, input);
    return result.ok ? null : result.message;
  }, []);
