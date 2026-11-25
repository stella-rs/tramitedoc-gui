'use client';

import type { JSX } from 'react';
import { Field, Input, Select } from '@/components/ui/form';
import { usePagesField } from '../hooks/use-pages-field';
import { LEVEL_OPTIONS, PAGE_MODE_LABELS, REASON_SUGGESTIONS } from '../lib/profile-options';
import { STAMP_STYLE_HINTS, STAMP_STYLE_LABELS, STAMP_STYLES } from '../lib/stamp-style';
import type { PageMode, ProfileFieldsProps, SignatureLevel, StampStyle } from '../types';

// The profile's parameters (everything but the stamp position)
export const ProfileFields = ({ value, onChange, errors, owners }: ProfileFieldsProps): JSX.Element => {
  const pages = usePagesField(value.pages, (next): void => onChange({ pages: next }));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Entidad (SGD)" htmlFor="pf-key" hint="Global = disponible para el SGD de todas las entidades.">
          <Select id="pf-key" value={value.key_id ?? ''} onChange={(e): void => onChange({ key_id: e.target.value || null })}>
            <option value="">Global</option>
            {owners.map((k) => (
              <option key={k.id} value={k.id} disabled={!k.is_active && k.id !== value.key_id}>
                {k.name}
                {!k.is_active ? ' (revocada)' : ''}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Nombre del perfil" htmlFor="pf-name" error={errors.name}>
          <Input id="pf-name" placeholder="Ej.: Firma de Gerencia" value={value.name} onChange={(e): void => onChange({ name: e.target.value })} aria-invalid={!!errors.name} />
        </Field>
      </div>

      <Field label="Tipo de sello" htmlFor="pf-style" hint={`${STAMP_STYLE_HINTS[value.stamp_style]} Usa el logo de ese tipo configurado en la entidad.`}>
        <Select id="pf-style" value={value.stamp_style} onChange={(e): void => onChange({ stamp_style: e.target.value as StampStyle, visto_bueno: e.target.value === 'visto_bueno' })}>
          {STAMP_STYLES.map((s) => (
            <option key={s} value={s}>
              {STAMP_STYLE_LABELS[s]}
            </option>
          ))}
        </Select>
      </Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Nivel de firma (signatureLevel)" htmlFor="pf-level" error={errors.signature_level}>
          <Select id="pf-level" value={value.signature_level} onChange={(e): void => onChange({ signature_level: e.target.value as SignatureLevel })}>
            {LEVEL_OPTIONS.map((l) => (
              <option key={l.value} value={l.value}>
                {l.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="TSA (webTsa)" htmlFor="pf-tsa" error={errors.tsa_url} hint={value.signature_level === 'B' ? 'No aplica al nivel B.' : 'RFC 3161.'}>
          <Input id="pf-tsa" value={value.tsa_url} disabled={value.signature_level === 'B'} placeholder="https://tsa.example.gob.pe/tsr" onChange={(e): void => onChange({ tsa_url: e.target.value })} aria-invalid={!!errors.tsa_url} />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Field label="Motivo (signatureReason)" htmlFor="pf-reason" className="sm:col-span-3">
          <Input id="pf-reason" list="pf-reasons" placeholder="Ej.: Soy el autor del documento" value={value.reason} onChange={(e): void => onChange({ reason: e.target.value })} />
          <datalist id="pf-reasons">
            {REASON_SUGGESTIONS.map((m) => (
              <option key={m} value={m} />
            ))}
          </datalist>
        </Field>
        <Field label="Cargo (role)" htmlFor="pf-cargo" className="sm:col-span-2">
          <Input id="pf-cargo" placeholder="Ej.: Gerente General" value={value.cargo} onChange={(e): void => onChange({ cargo: e.target.value })} />
        </Field>
        <Field label="Lugar" htmlFor="pf-lugar">
          <Input id="pf-lugar" placeholder="Ej.: Lima, Perú" value={value.lugar} onChange={(e): void => onChange({ lugar: e.target.value })} />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Páginas (stampPage)" htmlFor="pf-mode" error={errors.page_mode}>
          <Select id="pf-mode" value={value.page_mode} onChange={(e): void => onChange({ page_mode: e.target.value as PageMode })}>
            {(Object.keys(PAGE_MODE_LABELS) as PageMode[]).map((m) => (
              <option key={m} value={m}>
                {PAGE_MODE_LABELS[m]}
              </option>
            ))}
          </Select>
        </Field>
        {value.page_mode === 'list' && (
          <Field label="Lista de páginas" htmlFor="pf-pages" error={pages.error ?? errors.pages} hint="Ej.: 1, 3, 5-7">
            <Input id="pf-pages" placeholder="1, 3, 5-7" value={pages.text} onChange={(e): void => pages.change(e.target.value)} aria-invalid={!!(pages.error ?? errors.pages)} />
          </Field>
        )}
      </div>

      <Field label="Logo (imageToStamp)" htmlFor="pf-logo" error={errors.logo_url} hint="URL de un PNG. Vacío = logo configurado en el agente/servidor.">
        <Input id="pf-logo" value={value.logo_url} placeholder="https://…/logo.png" onChange={(e): void => onChange({ logo_url: e.target.value })} />
      </Field>
    </div>
  );
};
