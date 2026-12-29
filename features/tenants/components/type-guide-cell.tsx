'use client';

import type { JSX } from 'react';
import { Select } from '@/components/ui/form';
import { STAMP_STYLE_LABELS, STAMP_STYLES } from '@/features/profiles/lib/stamp-style';
import type { StampStyle } from '@/features/profiles/types';
import type { TypeGuideCellProps } from '../types';

// The stamp a document type is test-signed with; where it goes is set in the Sellos tab
export const TypeGuideCell = ({ row, onChange }: TypeGuideCellProps): JSX.Element => (
  <Select className="h-8 text-xs" aria-label={`Sello de prueba de ${row.type.name}`} title="Se estampa en la posición que tiene este tipo en «Sellos»" value={row.guide} disabled={row.busy} onChange={(e): void => onChange(e.target.value as StampStyle)}>
    {STAMP_STYLES.map((s) => (
      <option key={s} value={s}>
        {STAMP_STYLE_LABELS[s]}
      </option>
    ))}
  </Select>
);
