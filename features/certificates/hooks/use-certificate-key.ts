'use client';

import { useCallback, useRef, useState } from 'react';
import type { ActionResult } from '@/lib/api/types';
import { signAskingKey } from '../lib/certificate-key';
import type { CertificateKeyPrompt, HeldKey, UseCertificateKeyResult } from '../types';

// Asks for a certificate's key while signing with it; the key is never stored
export const useCertificateKey = (): UseCertificateKeyResult => {
  const [prompt, setPrompt] = useState<CertificateKeyPrompt | null>(null);
  const answer = useRef<((key: string | null) => void) | null>(null);

  const settle = useCallback((key: string | null): void => {
    answer.current?.(key);
    answer.current = null;
    setPrompt(null);
  }, []);

  const run = useCallback(
    <T>(attempt: (key?: string) => Promise<ActionResult<T>>, held?: HeldKey): Promise<ActionResult<T> | null> =>
      signAskingKey(
        attempt,
        (error) =>
          new Promise((resolve) => {
            answer.current?.(null);
            answer.current = resolve;
            setPrompt({ error });
          }),
        held,
      ),
    [],
  );

  const cancel = useCallback((): void => settle(null), [settle]);
  return { run, dialog: { prompt, confirm: settle, cancel } };
};
