'use client';

import { FileText } from 'lucide-react';
import type { JSX } from 'react';
import { MOTIVO_OPTIONS } from '../lib/signer-options';
import type { MotivoSelectProps } from '../types';

// Reason of a Firma Digital signature
export const MotivoSelect = ({ value, onChange }: MotivoSelectProps): JSX.Element => (
  <div className="space-y-1">
    <label className="flex items-center gap-2 text-xs font-semibold text-foreground/80">
      <FileText size={14} className="text-brand" /> Motivo de la firma
    </label>
    <select value={value} onChange={(e): void => onChange(e.target.value)} className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm transition-colors focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none">
      {MOTIVO_OPTIONS.map((motivo) => (
        <option key={motivo} value={motivo}>
          {motivo}
        </option>
      ))}
    </select>
  </div>
);
