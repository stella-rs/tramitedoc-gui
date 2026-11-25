'use client';

import type { JSX } from 'react';
import { Select } from '@/components/ui/form';
import type { CertificateSelectProps } from '../types';

// Test certificate to sign with: the entity's test certificates, or the API's built-in one
export const CertificateSelect = ({ id, options, value, onChange, disabled }: CertificateSelectProps): JSX.Element => (
  <Select id={id} className="h-8 w-auto max-w-full text-xs" value={value} disabled={disabled} onChange={(e): void => onChange(e.target.value)}>
    {options.map((o) => (
      <option key={o.value} value={o.value} disabled={o.disabled}>
        {o.label}
      </option>
    ))}
  </Select>
);
