'use client';

import { useCallback, useState } from 'react';
import type { ValidationReport } from '@/features/systems/types';
import { bytesToBase64 } from '@/lib/bytes';
import type { PickedFile } from '@/lib/types';
import { validatePdfAction } from '../actions/validate-pdf';
import type { UseValidatePdfResult, ValidateStatus } from '../types';

// Server validation of one PDF
export const useValidatePdf = (): UseValidatePdfResult => {
  const [status, setStatus] = useState<ValidateStatus>('idle');
  const [report, setReport] = useState<ValidationReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  const validate = useCallback(async (file: PickedFile): Promise<void> => {
    setStatus('validating');
    setError(null);
    setReport(null);
    const result = await validatePdfAction(bytesToBase64(file.bytes));
    if (result.ok) {
      setReport(result.data);
      setStatus('done');
    } else {
      setError(result.status === 404 ? 'La API aún no valida PDF desde la consola (POST /api/admin/validate-pdf): actualízala.' : result.message);
      setStatus('error');
    }
  }, []);

  const reset = useCallback((): void => {
    setStatus('idle');
    setReport(null);
    setError(null);
  }, []);

  return { status, report, error, validate, reset };
};
