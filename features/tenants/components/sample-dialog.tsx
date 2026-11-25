'use client';

import { FileUp, Loader2 } from 'lucide-react';
import type { JSX } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FileDropZone } from '@/components/ui/file-drop-zone';
import { Field, Input } from '@/components/ui/form';
import { formatBytes } from '@/features/systems/lib/test-runs';
import { useSampleForm } from '../hooks/use-sample-form';
import type { SampleDialogProps } from '../types';
import { GuideSelect } from './guide-select';

// Upload a sample PDF of the entity (sample = null) or edit its name, description and linked guide
export const SampleDialog = ({ tenant, open, sample, docType, guideGroups, onClose, onSaved }: SampleDialogProps): JSX.Element => {
  const f = useSampleForm(
    tenant.id,
    sample,
    open,
    (): void => {
      onSaved();
      onClose();
    },
    docType,
  );
  const creating = !sample;

  return (
    <Dialog open={open} onOpenChange={(o): void => (!o && !f.busy ? onClose() : undefined)}>
      <DialogContent className="sm:max-w-xl">
        <form onSubmit={f.submit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>{creating ? (docType ? `PDF de prueba · ${docType.name}` : 'Subir PDF de prueba') : 'Editar PDF de prueba'}</DialogTitle>
            <DialogDescription>Genera el PDF desde el SGD de la entidad (la plantilla del tipo de documento) y súbelo aquí. Las pruebas lo firman con la guía que elijas.</DialogDescription>
          </DialogHeader>

          {creating && (
            <FileDropZone extensions={['pdf']} label="Suelta el PDF de la plantilla" disabled={f.busy} onFiles={([file]): void => f.setFile(file)} onReject={f.setError} className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-input p-5 text-center">
              <FileUp size={20} className="text-muted-foreground" />
              {f.file ? (
                <p className="text-xs">
                  <span className="font-medium">{f.file.name}</span> <span className="text-muted-foreground">· {formatBytes(f.file.bytes.length)}</span>
                </p>
              ) : (
                <p className="text-[11px] text-muted-foreground">PDF de hasta 10 MB · arrástralo aquí</p>
              )}
              <Button type="button" variant="outline" size="sm" disabled={f.busy} onClick={(): void => void f.pick()}>
                {f.file ? 'Cambiar PDF…' : 'Elegir PDF…'}
              </Button>
            </FileDropZone>
          )}

          <Field label="Nombre" htmlFor="sample-name" hint={creating ? 'Por defecto, el nombre del archivo. Debe ser único en la entidad.' : 'Debe ser único en la entidad.'}>
            <Input id="sample-name" value={f.values.name} disabled={f.busy} onChange={(e): void => f.setValues({ name: e.target.value })} placeholder="Oficio, Memorándum…" />
          </Field>
          <Field label="Descripción (opcional)" htmlFor="sample-description">
            <Input id="sample-description" value={f.values.description} disabled={f.busy} onChange={(e): void => f.setValues({ description: e.target.value })} placeholder="Tipo de documento del SGD, área…" />
          </Field>
          <Field label="Guía de firma" htmlFor="sample-guide" hint="Perfil (global o del SGD de la entidad) con la posición y páginas del sello, o solo un tipo de sello.">
            <GuideSelect id="sample-guide" value={f.values.guide} groups={guideGroups} disabled={f.busy} onChange={(guide): void => f.setValues({ guide })} />
          </Field>

          {f.error && <p className="text-xs text-destructive">{f.error}</p>}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose} disabled={f.busy}>
              Cancelar
            </Button>
            <Button type="submit" disabled={f.busy} className="gap-2">
              {f.busy && <Loader2 size={14} className="animate-spin" />} {creating ? 'Subir' : 'Guardar'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
