'use client';

import { FlaskConical, Usb } from 'lucide-react';
import type { JSX } from 'react';
import { cn } from '@/lib/utils';
import type { SignSource, SignSourceSwitchProps } from '../types';

const SOURCES: { value: SignSource; label: string; hint: string; icon: typeof Usb }[] = [
  { value: 'agent', label: 'Mi certificado (agente)', hint: 'DNIe, token o almacén del equipo', icon: Usb },
  { value: 'test', label: 'Certificado de prueba (servidor)', hint: 'Solo para ver la posición del sello', icon: FlaskConical },
];

// Certificate source of Firmar
export const SignSourceSwitch = ({ value, onChange }: SignSourceSwitchProps): JSX.Element => (
  <div role="radiogroup" aria-label="Certificado" className="flex flex-wrap gap-2">
    {SOURCES.map(({ value: v, label, hint, icon: Icon }) => (
      <button key={v} type="button" role="radio" aria-checked={value === v} onClick={(): void => onChange(v)} className={cn('flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50', value === v ? 'border-brand/40 bg-brand-soft text-brand' : 'text-muted-foreground hover:bg-accent')}>
        <Icon size={15} className="shrink-0" />
        <span>
          <span className="block font-bold">{label}</span>
          <span className="block text-[10px] opacity-80">{hint}</span>
        </span>
      </button>
    ))}
  </div>
);
