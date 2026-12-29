import type { JSX } from 'react';
import { Field, Input } from '@/components/ui/form';
import { MAX_KEY, MIN_KEY } from '../lib/certificate-key';
import type { CertificateKeyFieldsProps } from '../types';

// New key of a certificate, typed twice
export const CertificateKeyFields = ({ id, label = 'Clave para firmar', value, onChange, error, hint, disabled }: CertificateKeyFieldsProps): JSX.Element => (
  <div className="space-y-1.5">
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label={label} htmlFor={id}>
        <Input id={id} type="password" placeholder={`Mínimo ${MIN_KEY} caracteres`} autoComplete="new-password" maxLength={MAX_KEY} aria-invalid={!!error} aria-describedby={`${id}-note`} value={value.key} disabled={disabled} onChange={(e): void => onChange({ ...value, key: e.target.value })} />
      </Field>
      <Field label="Repetir clave" htmlFor={`${id}-repeat`}>
        <Input id={`${id}-repeat`} type="password" placeholder="Escríbela otra vez" autoComplete="new-password" maxLength={MAX_KEY} aria-invalid={!!error} aria-describedby={`${id}-note`} value={value.repeated} disabled={disabled} onChange={(e): void => onChange({ ...value, repeated: e.target.value })} />
      </Field>
    </div>
    <p id={`${id}-note`} role={error ? 'alert' : undefined} className={error ? 'text-[11px] text-destructive' : 'text-[11px] text-muted-foreground'}>
      {error ?? hint ?? `Mínimo ${MIN_KEY} caracteres. Se pide en cada firma y no se puede recuperar, solo cambiar.`}
    </p>
  </div>
);
