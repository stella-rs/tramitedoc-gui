'use client';

import type { JSX } from 'react';
import { cn } from '@/lib/utils';
import { useSignPage } from '../hooks/use-sign-page';
import { SIGNER_MODES } from '../lib/signer-options';
import { SignerView } from './signer-view';

// Signing test with the local agent (desktop app only)
export const SignPage = (): JSX.Element => {
  const { mode, setMode } = useSignPage();

  return (
    <div className="flex h-full min-h-[640px] flex-col gap-4">
      <div className="flex w-fit gap-0.5 rounded-lg bg-secondary p-1">
        {SIGNER_MODES.map(({ value, label, icon: Icon }) => (
          <button key={value} onClick={(): void => setMode(value)} className={cn('flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-bold transition-all', mode === value ? 'bg-background text-brand shadow-sm' : 'text-muted-foreground hover:text-foreground')}>
            <Icon size={14} /> {label}
          </button>
        ))}
      </div>
      <div className="min-h-0 flex-1">
        {/* key: a new mode starts with a clean state */}
        <SignerView key={mode} mode={mode} />
      </div>
    </div>
  );
};
