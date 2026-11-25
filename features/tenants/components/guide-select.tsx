'use client';

import type { JSX } from 'react';
import { Select } from '@/components/ui/form';
import { NO_GUIDE_LABEL } from '../lib/sample-guide';
import type { GuideSelectProps } from '../types';

// Guide a sample is signed with: a profile (global or of one of the entity's systems) or a stamp style
export const GuideSelect = ({ id, value, groups, onChange, disabled }: GuideSelectProps): JSX.Element => (
  <Select id={id} value={value} disabled={disabled} onChange={(e): void => onChange(e.target.value)}>
    <option value="">{NO_GUIDE_LABEL} (sello de firma por defecto)</option>
    {groups.map((g) => (
      <optgroup key={g.label} label={g.label}>
        {g.options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </optgroup>
    ))}
    {/* A linked profile that is no longer offered stays selectable */}
    {value && !groups.some((g) => g.options.some((o) => o.value === value)) && <option value={value}>Perfil no disponible</option>}
  </Select>
);
