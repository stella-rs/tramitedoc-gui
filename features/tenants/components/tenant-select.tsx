'use client';

import type { JSX } from 'react';
import { Select } from '@/components/ui/form';
import { useTenantOptions } from '../hooks/use-tenant-options';
import type { TenantSelectProps } from '../types';

// Entity picker for systems and certificates; '' = none (global Zitadel). Disabled while the API has no entities.
export const TenantSelect = ({ id, value, onChange, disabled, className }: TenantSelectProps): JSX.Element => {
  const { tenants, loading, available } = useTenantOptions();
  return (
    <Select id={id} className={className} value={value} disabled={disabled || loading || !available} onChange={(e): void => onChange(e.target.value)}>
      <option value="">{available || loading ? 'Ninguna (Zitadel global)' : 'La API no tiene entidades'}</option>
      {tenants.map((t) => (
        <option key={t.id} value={t.id}>
          {t.name}
          {t.is_active ? '' : ' (desactivada)'}
        </option>
      ))}
      {/* An id not in the list (deleted or not loaded yet) stays selectable */}
      {value && !tenants.some((t) => t.id === value) && <option value={value}>{value}</option>}
    </Select>
  );
};
