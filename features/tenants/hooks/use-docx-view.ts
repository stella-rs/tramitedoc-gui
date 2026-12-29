'use client';

import { useEffect, useRef, useState } from 'react';
import { renderDocx } from '../lib/render-docx';
import type { UseDocxViewResult } from '../types';

// Draws a .docx inside `hostRef` (only its first page, `thumbWidth` px wide, when given) and reports how it went; a newer document discards the one still rendering
export const useDocxView = (bytes: Uint8Array, thumbWidth?: number): UseDocxViewResult => {
  const hostRef = useRef<HTMLDivElement>(null);
  const [result, setResult] = useState<{ bytes: Uint8Array; ok: boolean } | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let active = true;
    renderDocx(bytes, thumbWidth).then(
      (view): void => {
        if (!active) return;
        (host.shadowRoot ?? host.attachShadow({ mode: 'open' })).replaceChildren(view);
        setResult({ bytes, ok: true });
      },
      (err: unknown): void => {
        console.error('No se pudo mostrar el .docx', err);
        if (active) setResult({ bytes, ok: false });
      },
    );
    return (): void => {
      active = false;
    };
  }, [bytes, thumbWidth]);

  return { hostRef, status: result?.bytes !== bytes ? 'rendering' : result.ok ? 'ready' : 'failed' };
};
