'use client';

import { useState } from 'react';
import { formatPages, parsePages } from '../lib/profile-validation';
import type { UsePagesFieldResult } from '../types';

// "1, 3-5" text box over the profile's page list: keeps what the user types and reports parse errors
export const usePagesField = (pages: number[], onPages: (pages: number[]) => void): UsePagesFieldResult => {
  const [text, setText] = useState(formatPages(pages));
  const [error, setError] = useState<string | null>(null);
  // Pages changed from outside (another profile loaded): show them
  const [shown, setShown] = useState(pages);
  if (shown !== pages) {
    setShown(pages);
    let parsed: number[] | null = null;
    try {
      parsed = parsePages(text);
    } catch {
      parsed = null;
    }
    if (!parsed || formatPages(parsed) !== formatPages(pages)) setText(formatPages(pages));
  }

  const change = (next: string): void => {
    setText(next);
    try {
      onPages(parsePages(next));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  return { text, error, change };
};
