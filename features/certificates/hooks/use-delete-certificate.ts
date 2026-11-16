'use client';

import { useCallback } from 'react';
import { deleteCertificateAction } from '../actions/delete-certificate';
import type { UseDeleteCertificateResult } from '../types';

// Deletes a stored certificate; the confirm dialog shows the error, if any
export const useDeleteCertificate = (): UseDeleteCertificateResult => {
  const remove = useCallback(async (id: string): Promise<string | null> => {
    const result = await deleteCertificateAction(id);
    return result.ok ? null : result.message;
  }, []);
  return { remove };
};
