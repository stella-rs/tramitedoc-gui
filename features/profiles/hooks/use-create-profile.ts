'use client';

import { useCallback } from 'react';
import { createProfileAction } from '../actions/create-profile';
import type { ProfileInput } from '../types';

// Resolves with an error message, or null when created
export const useCreateProfile = (): ((input: ProfileInput) => Promise<string | null>) =>
  useCallback(async (input: ProfileInput): Promise<string | null> => {
    const result = await createProfileAction(input);
    return result.ok ? null : result.message;
  }, []);
