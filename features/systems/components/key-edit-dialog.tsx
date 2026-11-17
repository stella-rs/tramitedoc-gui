'use client';

import { Loader2 } from 'lucide-react';
import type { JSX } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Checkbox, Field, Input } from '@/components/ui/form';
import { TenantSelect } from '@/features/tenants/components/tenant-select';
import { useKeyEditForm } from '../hooks/use-key-edit-form';
import type { KeyEditDialogProps } from '../types';

export const KeyEditDialog = ({ apiKey, onClose, onSaved }: KeyEditDialogProps): JSX.Element => {
  const { values, setValues, busy, error, submit } = useKeyEditForm(apiKey, onSaved, onClose);

  return (
    <Dialog open={!!apiKey} onOpenChange={(o): void => (!o && !busy ? onClose() : undefined)}>
      <DialogContent>
        <form onSubmit={submit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Editar sistema</DialogTitle>
            <DialogDescription>La API key en sí no cambia; solo sus datos.</DialogDescription>
          </DialogHeader>
          <Field label="Nombre del sistema" htmlFor="edit-name">
            <Input id="edit-name" placeholder="SGD, Numerador…" value={values.name} onChange={(e): void => setValues({ name: e.target.value })} />
          </Field>
          <Field label="Entidad" htmlFor="edit-tenant" hint="Cambiarla hace que el sistema acepte solo usuarios del Zitadel de la nueva entidad.">
            <TenantSelect id="edit-tenant" value={values.tenantId} onChange={(tenantId): void => setValues({ tenantId })} />
          </Field>
          <Checkbox label="Validar dominios" description="Solo acepta certificados PFX descargados de los dominios permitidos de este sistema." checked={values.checkDomains} onChange={(e): void => setValues({ checkDomains: e.target.checked })} />
          <Checkbox label="Exige usuario de Zitadel" description="Toda firma debe traer el usuario (X-Signer-Token). Para sistemas que usan Zitadel; los de login propio la dejan desactivada." checked={values.requireSigner} onChange={(e): void => setValues({ requireSigner: e.target.checked })} />
          <Field label="Vence" htmlFor="edit-expires" hint="Vacío = no vence.">
            <div className="flex gap-2">
              <Input id="edit-expires" type="datetime-local" value={values.expires} onChange={(e): void => setValues({ expires: e.target.value })} />
              {values.expires && (
                <Button type="button" variant="ghost" size="sm" className="h-9" onClick={(): void => setValues({ expires: '' })}>
                  Quitar
                </Button>
              )}
            </div>
          </Field>
          {error && <p className="text-xs text-destructive">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose} disabled={busy}>
              Cancelar
            </Button>
            <Button type="submit" disabled={busy} className="gap-2">
              {busy && <Loader2 size={14} className="animate-spin" />} Guardar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
