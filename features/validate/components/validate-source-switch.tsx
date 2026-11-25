'use client';

import type { JSX } from 'react';
import { cn } from '@/lib/utils';
import type { ValidateSource, ValidateSourceSwitchProps } from '../types';

const SOURCES: { value: ValidateSource; label: string }[] = [
  { value: 'agent', label: 'Agente local' },
  { value: 'server', label: 'Servidor' },
];

// Who validates: the local agent or the server
export const ValidateSourceSwitch = ({ value, onChange }: ValidateSourceSwitchProps): JSX.Element => (
  <div role="radiogroup" aria-label="Validar con" className="flex gap-0.5 rounded-lg bg-secondary p-1">
    {SOURCES.map((s) => (
      <button key={s.value} type="button" role="radio" aria-checked={value === s.value} onClick={(): void => onChange(s.value)} className={cn('rounded-md px-3 py-1 text-xs font-bold transition-all', value === s.value ? 'bg-background text-brand shadow-sm' : 'text-muted-foreground hover:text-foreground')}>
        {s.label}
      </button>
    ))}
  </div>
);
