'use client';

import { useCallback } from 'react';
import { uploadLogoAction } from '../actions/upload-logo';
import type { UseUploadLogoResult } from '../types';

export const useUploadLogo = (): UseUploadLogoResult => {
  const upload = useCallback(async (...args: Parameters<typeof uploadLogoAction>): Promise<string | null> => {
    const result = await uploadLogoAction(...args);
    return result.ok ? null : result.message;
  }, []);
  return { upload };
};
