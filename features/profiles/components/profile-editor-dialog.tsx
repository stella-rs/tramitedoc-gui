'use client';

import { Loader2 } from 'lucide-react';
import type { FormEvent, JSX } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useProfileEditor } from '../hooks/use-profile-editor';
import { stampKindOf } from '../lib/stamp-style';
import type { ProfileEditorDialogProps } from '../types';
import { FirmaPeruPanel } from './firma-peru-panel';
import { sampleTemplateFor } from '../lib/sgd-presets';
import { PositionEditor } from './position-editor';
import { ProfileFields } from './profile-fields';

// Create or edit a profile: fields, Firma Perú equivalence and the stamp position over a sample PDF
export const ProfileEditorDialog = ({ target, owners, onClose, onSaved }: ProfileEditorDialogProps): JSX.Element => {
  const editor = useProfileEditor(target, onSaved, onClose);
  const { form, errors, editing, busy } = editor;

  const onSubmit = (e: FormEvent): void => {
    e.preventDefault();
    void editor.submit();
  };

  return (
    <Dialog
      open={!!target}
      onOpenChange={(o): void => {
        if (!o && !busy) onClose();
      }}
    >
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-6xl">
        <form onSubmit={onSubmit} className="space-y-5">
          <DialogHeader>
            <DialogTitle>{editing ? `Editar perfil «${editing.name}»` : 'Nuevo perfil de firma'}</DialogTitle>
            <DialogDescription>
              Parámetros que la API aplica cuando el SGD de una entidad firma con <code>profile_id</code>; lo que venga en la petición tiene prioridad.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="space-y-5">
              <ProfileFields value={form} onChange={editor.patch} errors={errors} owners={owners} />
              <FirmaPeruPanel rows={editor.firmaPeru} />
            </div>
            <div className="space-y-2">
              <p className="text-xs font-semibold text-foreground/80">Posición del sello (positionx / positiony)</p>
              <PositionEditor value={{ x: form.stamp_x, y: form.stamp_y }} onChange={({ x, y }): void => editor.patch({ stamp_x: x, stamp_y: y })} vistoBueno={stampKindOf(form.stamp_style) === 'visto_bueno'} onPageSize={editor.onPageSize} initialTemplate={target && 'profile' in target ? sampleTemplateFor(target.profile.name) : null} />
              {(errors.stamp_x || errors.stamp_y) && <p className="text-[11px] text-destructive">{errors.stamp_x ?? errors.stamp_y}</p>}
            </div>
          </div>

          {editor.error && <p className="text-xs text-destructive">{editor.error}</p>}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose} disabled={busy}>
              Cancelar
            </Button>
            <Button type="submit" disabled={busy} className="gap-2">
              {busy && <Loader2 size={14} className="animate-spin" />} {editing ? 'Guardar' : 'Crear perfil'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
