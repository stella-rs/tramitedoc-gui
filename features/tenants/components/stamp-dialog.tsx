'use client';

import { Loader2, RotateCcw } from 'lucide-react';
import type { JSX } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Checkbox, Field, Input, Select } from '@/components/ui/form';
import { PositionEditor } from '@/features/profiles/components/position-editor';
import { PAGE_MODE_LABELS } from '@/features/profiles/lib/profile-options';
import { PAGE_MODES } from '@/features/profiles/lib/profile-validation';
import { STAMP_STYLE_HINTS, STAMP_STYLE_LABELS, STAMP_STYLES } from '@/features/profiles/lib/stamp-style';
import type { PageMode, StampStyle } from '@/features/profiles/types';
import { useStampForm } from '../hooks/use-stamp-form';
import { MAX_STAMP_PAGES } from '../lib/doc-type-stamps';
import type { StampDialogProps } from '../types';

// New or edit dialog of a type's fixed stamp position; the type and style of an existing one cannot change
export const StampDialog = ({ tenant, open, stamp, types, existing, onClose, onSaved }: StampDialogProps): JSX.Element => {
  const f = useStampForm(tenant.id, stamp, existing, open, onSaved);
  const editing = !!stamp;
  const v = f.values;

  return (
    <Dialog open={open} onOpenChange={(o): void => (!o && !f.busy ? onClose() : undefined)}>
      <DialogContent className="sm:max-w-3xl">
        <form onSubmit={f.submit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>{editing ? `Posición del sello · ${types.find((t) => t.code === v.code)?.name ?? v.code}` : 'Nueva posición de sello'}</DialogTitle>
            <DialogDescription>Dónde va el sello en los documentos de este tipo. El SGD edita la misma posición: los cambios de un lado se ven en el otro.</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
            <div className="space-y-4">
              <Field label="Tipo de documento" htmlFor="stamp-type">
                <Select id="stamp-type" value={v.code} disabled={editing || f.busy} onChange={(e): void => f.setValues({ code: e.target.value })}>
                  {!editing && <option value="">Elegir tipo…</option>}
                  {editing && !types.some((t) => t.code === v.code) && <option value={v.code}>{v.code}</option>}
                  {types.map((t) => (
                    <option key={t.code} value={t.code}>
                      {t.name} ({t.code})
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Estilo de sello" htmlFor="stamp-style" hint={STAMP_STYLE_HINTS[v.style]}>
                <Select id="stamp-style" value={v.style} disabled={editing || f.busy} onChange={(e): void => f.setValues({ style: e.target.value as StampStyle })}>
                  {STAMP_STYLES.map((s) => (
                    <option key={s} value={s}>
                      {STAMP_STYLE_LABELS[s]}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Hojas" htmlFor="stamp-pages-mode">
                <Select id="stamp-pages-mode" value={v.pageMode} disabled={f.busy} onChange={(e): void => f.setValues({ pageMode: e.target.value as PageMode })}>
                  {PAGE_MODES.map((m) => (
                    <option key={m} value={m}>
                      {PAGE_MODE_LABELS[m]}
                    </option>
                  ))}
                </Select>
              </Field>
              {v.pageMode === 'list' && (
                <Field label="Páginas" htmlFor="stamp-pages" hint={`Por ejemplo 1, 3-5 · hasta ${MAX_STAMP_PAGES} páginas.`}>
                  <Input id="stamp-pages" value={v.pages} disabled={f.busy} onChange={(e): void => f.setValues({ pages: e.target.value })} placeholder="1, 3-5" />
                </Field>
              )}
              <Checkbox checked={v.locked} disabled={f.busy} onChange={(e): void => f.setValues({ locked: e.target.checked })} label="Posición fija" description="El SGD no puede mover el sello ni cambiar las hojas al firmar. Sin marcar, es solo la posición sugerida." />
              <p className="text-[11px] text-muted-foreground">
                Posición: {Math.round(v.position.x * 1000) / 10} % desde la izquierda · {Math.round(v.position.y * 1000) / 10} % desde arriba
                {v.position.x === 0 && v.position.y === 0 && ' (la del motor por defecto)'}.
              </p>
            </div>
            <PositionEditor value={v.position} onChange={(position): void => f.setValues({ position })} vistoBueno={v.style === 'visto_bueno'} />
          </div>

          {f.error && <p className="text-xs text-destructive">{f.error}</p>}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose} disabled={f.busy}>
              Cancelar
            </Button>
            {f.conflict ? (
              <Button type="button" variant="outline" className="gap-2" onClick={onSaved}>
                <RotateCcw size={14} /> Cerrar y recargar
              </Button>
            ) : (
              <Button type="submit" disabled={f.busy} className="gap-2">
                {f.busy && <Loader2 size={14} className="animate-spin" />} Guardar
              </Button>
            )}
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
