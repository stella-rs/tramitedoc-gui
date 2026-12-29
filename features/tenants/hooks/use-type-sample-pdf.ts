'use client';

import { useEffect, useState } from 'react';
import type { UseTypeSamplePdfResult } from '../types';
import { useLoadTypePdf } from './use-load-type-pdf';

// The type's own PDF to place its stamps over; without one (or if it fails) the editor starts on a blank A4
export const useTypeSamplePdf = (ref: string, code: string, hasPdf: boolean): UseTypeSamplePdfResult => {
  const { load } = useLoadTypePdf();
  const [state, setState] = useState<UseTypeSamplePdfResult>({ loading: hasPdf, pdf: null, error: null });

  useEffect(() => {
    if (!hasPdf) return;
    let active = true;
    void load(ref, code, '').then((result): void => {
      if (active) setState(typeof result === 'string' ? { loading: false, pdf: null, error: result } : { loading: false, pdf: { name: result.filename, bytes: result.bytes }, error: null });
    });
    return (): void => {
      active = false;
    };
  }, [ref, code, hasPdf, load]);

  return state;
};
