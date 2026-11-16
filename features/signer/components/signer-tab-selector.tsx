'use client';

import { Settings2 } from 'lucide-react';
import type { JSX } from 'react';
import { cn } from '@/lib/utils';
import { TAB_CONFIG } from '../lib/signer-options';
import type { SignerTab, SignerTabSelectorProps } from '../types';

const TABS: SignerTab[] = ['quick', 'advanced'];

// Quick / advanced switch, labelled per mode
export const SignerTabSelector = ({ mode, activeTab, onChange }: SignerTabSelectorProps): JSX.Element => {
  const config = TAB_CONFIG[mode];
  return (
    <div className="flex shrink-0 rounded-lg bg-secondary p-1">
      {TABS.map((tab) => {
        const label = tab === 'quick' ? config.quick.label : config.advanced.label;
        const Icon = tab === 'quick' ? config.quick.icon : Settings2;
        return (
          <button key={tab} onClick={(): void => onChange(tab)} className={cn('flex flex-1 items-center justify-center gap-2 rounded-md py-1.5 text-xs font-bold transition-all', activeTab === tab ? 'bg-background text-brand shadow-sm' : 'text-muted-foreground hover:text-foreground')}>
            <Icon size={14} /> {label}
          </button>
        );
      })}
    </div>
  );
};
