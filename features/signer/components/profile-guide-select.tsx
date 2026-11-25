'use client';

import type { JSX } from 'react';
import { Select } from '@/components/ui/form';
import type { ProfileGuideSelectProps } from '../types';

// Signing profile that places the stamp, or the manual position ('')
export const ProfileGuideSelect = ({ id, guides, value, onChange, disabled }: ProfileGuideSelectProps): JSX.Element => (
  <div className="space-y-1.5">
    <label htmlFor={id} className="text-xs font-bold">
      Posición del sello
    </label>
    <Select id={id} className="h-8 text-xs" value={value} disabled={disabled || guides.loading} onChange={(e): void => onChange(e.target.value)}>
      <option value="">Elegir en el PDF (manual)</option>
      <optgroup label="Perfil de firma (guía)">
        {guides.options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </optgroup>
    </Select>
    {value && <p className="text-[10px] text-muted-foreground">El perfil define posición, páginas, motivo y tipo de sello.</p>}
    {guides.error && <p className="text-[11px] text-destructive">No se pudieron cargar los perfiles: {guides.error.message}</p>}
  </div>
);
