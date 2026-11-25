'use client';

import { useCallback } from 'react';
import type { UseUploadLogoResult } from '@/features/systems/types';
import { uploadTenantLogoAction } from '../actions/upload-tenant-logo';

export const useUploadTenantLogo = (): UseUploadLogoResult => {
  const upload = useCallback(async (...args: Parameters<typeof uploadTenantLogoAction>): Promise<string | null> => {
    const result = await uploadTenantLogoAction(...args);
    return result.ok ? null : result.message;
  }, []);
  return { upload };
};
