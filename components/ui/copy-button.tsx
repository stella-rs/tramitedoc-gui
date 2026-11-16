'use client';

import { Check, Copy } from 'lucide-react';
import { useState, type JSX } from 'react';
import { Button } from './button';

// Copies a value to the clipboard and confirms for two seconds
export const CopyButton = ({ value, label = 'Copiar' }: { value: string; label?: string }): JSX.Element => {
  const [copied, setCopied] = useState(false);

  const copy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout((): void => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Button type="button" variant="outline" size="sm" className="shrink-0 gap-1.5" onClick={copy}>
      {copied ? <Check size={14} className="text-success" /> : <Copy size={14} />}
      {copied ? 'Copiada' : label}
    </Button>
  );
};
