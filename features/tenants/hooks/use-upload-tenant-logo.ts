'use client';

import { useCallback } from 'react';
import { uploadTenantLogoAction } from '../actions/upload-tenant-logo';
import type { UseUploadTenantLogoResult } from '../types';

export const useUploadTenantLogo = (): UseUploadTenantLogoResult => {
  const upload = useCallback(async (...args: Parameters<typeof uploadTenantLogoAction>): Promise<string | null> => {
    const result = await uploadTenantLogoAction(...args);
    if (result.ok) return null;
    // 405: an API that only knows one logo per kind
    return result.status === 405 ? 'Esta versión de tramitedoc-api aún no guarda un solo logo para todos los sellos: actualízala y reiníciala.' : result.message;
  }, []);
  return { upload };
};
