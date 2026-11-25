'use client';

import { Loader2 } from 'lucide-react';
import { useMemo, type JSX } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Checkbox, Field, Input } from '@/components/ui/form';
import { TenantSelect } from '@/features/tenants/components/tenant-select';
import { config } from '@/lib/env';
import { useKeyCreateForm } from '../hooks/use-key-create-form';
import type { KeyCreateDialogProps, KeyFormValues } from '../types';
import { KeyRawReveal } from './key-raw-reveal';
import { SgdKeyInstructions } from './sgd-key-instructions';

// New API key; with `sgdOf`, the SGD credential of that entity (fixed entity, signer required by default)
export const KeyCreateDialog = ({ open, onOpenChange, onCreated, sgdOf }: KeyCreateDialogProps): JSX.Element => {
  const sgdId = sgdOf?.id;
  const sgdName = sgdOf?.name;
  const initial = useMemo((): Partial<KeyFormValues> | undefined => (sgdId ? { name: `SGD ${sgdName ?? ''}`.trim(), tenantId: sgdId, requireSigner: true, checkDomains: false } : undefined), [sgdId, sgdName]);
  const { values, setValues, busy, error, result, submit, reset } = useKeyCreateForm(onCreated, initial);

  const close = (): void => {
    onOpenChange(false);
    reset();
  };

  return (
    // With the key on screen a click outside doesn't close it: it has to be confirmed
    <Dialog open={open} onOpenChange={(o): void => (o ? onOpenChange(true) : !result && !busy ? close() : undefined)}>
      <DialogContent showCloseButton={!result}>
        {result ? (
          <KeyRawReveal result={result} onDone={close} instructions={sgdOf ? <SgdKeyInstructions apiUrl={config.apiUrl} /> : undefined} />
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <DialogHeader>
              <DialogTitle>{sgdOf ? 'Crear credencial del SGD' : 'Nueva credencial'}</DialogTitle>
              <DialogDescription>{sgdOf ? `API key con la que el sgd-api de «${sgdOf.name}» llama a la API de firma.` : 'Crea la credencial (API key) con la que un sistema llama a la API de firma.'}</DialogDescription>
            </DialogHeader>
            <Field label="Nombre" htmlFor="key-name">
              <Input id="key-name" value={values.name} onChange={(e): void => setValues({ name: e.target.value })} placeholder="SGD GORE Ayacucho" autoFocus />
            </Field>
            {!sgdOf && (
              <Field label="Entidad" htmlFor="key-tenant" hint="Sus usuarios entran con el Zitadel de esta entidad y solo usan sus certificados.">
                <TenantSelect id="key-tenant" value={values.tenantId} onChange={(tenantId): void => setValues({ tenantId })} />
              </Field>
            )}
            <Checkbox label="Exige usuario de Zitadel" description="Toda firma debe traer el usuario (X-Signer-Token). El SGD inicia sesión con el Zitadel de la entidad, así que debe estar activado." checked={values.requireSigner} onChange={(e): void => setValues({ requireSigner: e.target.checked })} />
            <Checkbox label="Validar dominios" description="Solo acepta certificados PFX descargados de los dominios permitidos de esta credencial." checked={values.checkDomains} onChange={(e): void => setValues({ checkDomains: e.target.checked })} />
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
