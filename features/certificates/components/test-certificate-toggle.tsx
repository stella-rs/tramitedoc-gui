'use client';

import type { JSX } from 'react';
import { Checkbox } from '@/components/ui/form';
import type { TestCertificateToggleProps } from '../types';

// "Solo pruebas": a certificate for its entity's signing tests; needs an entity
export const TestCertificateToggle = ({ id, tenantId, checked, onChange, disabled }: TestCertificateToggleProps): JSX.Element => (
  <Checkbox id={id} label="Solo pruebas" description={tenantId ? 'Solo se usa en las pruebas de firma de la entidad; nunca firma documentos reales.' : 'Elige una entidad para marcarlo como certificado de prueba.'} checked={!!tenantId && checked} disabled={disabled || !tenantId} onChange={(e): void => onChange(e.target.checked)} />
);
