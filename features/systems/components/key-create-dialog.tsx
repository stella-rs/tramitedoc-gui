'use client';

import { Loader2 } from 'lucide-react';
import type { JSX } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Checkbox, Field, Input } from '@/components/ui/form';
import { TenantSelect } from '@/features/tenants/components/tenant-select';
import { useKeyCreateForm } from '../hooks/use-key-create-form';
import type { KeyCreateDialogProps } from '../types';
import { KeyRawReveal } from './key-raw-reveal';

export const KeyCreateDialog = ({ open, onOpenChange, onCreated }: KeyCreateDialogProps): JSX.Element => {
  const { values, setValues, busy, error, result, submit, reset } = useKeyCreateForm(onCreated);

  const close = (): void => {
    onOpenChange(false);
    reset();
  };

  return (
    // With the key on screen a click outside doesn't close it: it has to be confirmed
    <Dialog open={open} onOpenChange={(o): void => (o ? onOpenChange(true) : !result && !busy ? close() : undefined)}>
      <DialogContent showCloseButton={!result}>
        {result ? (
          <KeyRawReveal result={result} onDone={close} />
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Nuevo sistema</DialogTitle>
              <DialogDescription>Crea la credencial (API key) con la que un sistema llama a la API de firma.</DialogDescription>
            </DialogHeader>
            <Field label="Nombre del sistema" htmlFor="key-name">
              <Input id="key-name" value={values.name} onChange={(e): void => setValues({ name: e.target.value })} placeholder="SGD, Numerador…" autoFocus />
            </Field>
            <Field label="Entidad" htmlFor="key-tenant" hint="Sus usuarios entran con el Zitadel de esta entidad y solo usan sus certificados.">
              <TenantSelect id="key-tenant" value={values.tenantId} onChange={(tenantId): void => setValues({ tenantId })} />
            </Field>
            <Checkbox label="Validar dominios" description="Solo acepta certificados PFX descargados de los dominios permitidos de este sistema." checked={values.checkDomains} onChange={(e): void => setValues({ checkDomains: e.target.checked })} />
            <Checkbox label="Exige usuario de Zitadel" description="Toda firma debe traer el usuario (X-Signer-Token). Para sistemas que usan Zitadel; los de login propio la dejan desactivada." checked={values.requireSigner} onChange={(e): void => setValues({ requireSigner: e.target.checked })} />
            <Field label="Vence (opcional)" htmlFor="key-expires" hint="Vacío = no vence.">
              <Input id="key-expires" type="datetime-local" value={values.expires} onChange={(e): void => setValues({ expires: e.target.value })} />
            </Field>
            {error && <p className="text-xs text-destructive">{error}</p>}
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={close} disabled={busy}>
                Cancelar
              </Button>
              <Button type="submit" disabled={busy} className="gap-2">
                {busy && <Loader2 size={14} className="animate-spin" />} Crear
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};
