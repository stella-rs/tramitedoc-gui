'use client';

import { useRouter } from 'next/navigation';
import { useCallback, type MouseEvent } from 'react';

// Click anywhere on a table row to open its page. Its links and buttons keep their own action, and selecting text
// doesn't navigate; Ctrl/Cmd opens a new tab. Keep a real link in the row for the keyboard
export const useRowLink = (): ((e: MouseEvent<HTMLElement>, href: string) => void) => {
  const router = useRouter();
  return useCallback(
    (e: MouseEvent<HTMLElement>, href: string): void => {
      if (e.defaultPrevented || (e.target as Element).closest('a, button, input, select, label')) return;
      if (window.getSelection()?.type === 'Range') return;
      if (e.metaKey || e.ctrlKey) window.open(href, '_blank', 'noopener');
      else router.push(href);
    },
    [router],
  );
};
