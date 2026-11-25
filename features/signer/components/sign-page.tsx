'use client';

import type { JSX } from 'react';
import { cn } from '@/lib/utils';
import { useSignPage } from '../hooks/use-sign-page';
import { SIGNER_MODES } from '../lib/signer-options';
import { AdminLoginNotice } from './admin-login-notice';
import { SignSourceSwitch } from './sign-source-switch';
import { SignerView } from './signer-view';
import { TestSignerView } from './test-signer-view';

// Firmar: with the local agent (real certificate) or a server test certificate (position check only)
export const SignPage = (): JSX.Element => {
  const { mode, setMode, source, setSource, session } = useSignPage();

  return (
    <div className="flex h-full min-h-[640px] flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex w-fit gap-0.5 rounded-lg bg-secondary p-1">
          {SIGNER_MODES.map(({ value, label, icon: Icon }) => (
            <button key={value} onClick={(): void => setMode(value)} className={cn('flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-bold transition-all', mode === value ? 'bg-background text-brand shadow-sm' : 'text-muted-foreground hover:text-foreground')}>
              <Icon size={14} /> {label}
            </button>
          ))}
        </div>
        <SignSourceSwitch value={source} onChange={setSource} />
      </div>
      <div className="min-h-0 flex-1">
        {/* key: a new mode or source starts with a clean state */}
        {source === 'agent' ? <SignerView key={mode} mode={mode} session={session} /> : session.available ? <TestSignerView key={mode} mode={mode} /> : <AdminLoginNotice session={session} what="firmar con el certificado de prueba del servidor" />}
      </div>
    </div>
  );
};
