'use client';

import { Loader2 } from 'lucide-react';
import type { JSX } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Checkbox, Field, Input } from '@/components/ui/form';
import { useTenantForm } from '../hooks/use-tenant-form';
import type { TenantDialogProps } from '../types';

// New entity (tenant = null) or edit of an existing one
export const TenantDialog = ({ open, tenant, onClose, onSaved }: TenantDialogProps): JSX.Element => {
  const { values, setValues, busy, error, submit } = useTenantForm(tenant, open, (): void => {
    onSaved();
    onClose();
  });

  return (
    <Dialog open={open} onOpenChange={(o): void => (!o && !busy ? onClose() : undefined)}>
      <DialogContent>
        <form onSubmit={submit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>{tenant ? 'Editar entidad' : 'Nueva entidad'}</DialogTitle>
            <DialogDescription>Los tokens de sus usuarios se validan solo con el Zitadel que registres aquí.</DialogDescription>
          </DialogHeader>
          <Field label="Nombre" htmlFor="tenant-name">
            <Input id="tenant-name" value={values.name} onChange={(e): void => setValues({ name: e.target.value })} placeholder="GORE Ayacucho, Municipalidad de Huamanga…" autoFocus />
          </Field>
          <Field label="Zitadel de la entidad (issuer)" htmlFor="tenant-issuer" hint="URL https:// del Zitadel, la misma del campo «iss» de sus tokens.">
            <Input id="tenant-issuer" value={values.issuer} onChange={(e): void => setValues({ issuer: e.target.value })} placeholder="https://auth.entidad.gob.pe" className="font-mono text-xs" />
          </Field>
          <Field label="Audiencias" htmlFor="tenant-audiences" hint="Client id de la app de cada sistema de la entidad (o el id del proyecto), uno por línea.">
            <textarea id="tenant-audiences" rows={3} value={values.audiences} onChange={(e): void => setValues({ audiences: e.target.value })} placeholder={'312345678901234567\n312345678901234568'} className="w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </Field>
          <Field label="Metadato del DNI" htmlFor="tenant-dni" hint="Clave de los metadatos del usuario en Zitadel que guarda su DNI.">
            <Input id="tenant-dni" value={values.dniClaim} onChange={(e): void => setValues({ dniClaim: e.target.value })} placeholder="dni" className="font-mono text-xs" />
          </Field>
          {tenant && <Checkbox label="Activa" description="Desactivada, sus sistemas no pueden firmar con usuario." checked={values.active} onChange={(e): void => setValues({ active: e.target.checked })} />}
          {error && <p className="text-xs text-destructive">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose} disabled={busy}>
              Cancelar
            </Button>
            <Button type="submit" disabled={busy} className="gap-2">
              {busy && <Loader2 size={14} className="animate-spin" />} {tenant ? 'Guardar' : 'Crear'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
