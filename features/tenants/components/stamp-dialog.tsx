'use client';

import { Loader2, RotateCcw } from 'lucide-react';
import type { JSX } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Checkbox, Field, Input, Select } from '@/components/ui/form';
import { PositionEditor } from '@/features/profiles/components/position-editor';
import { PAGE_MODE_LABELS, PAGE_MODES } from '@/features/profiles/lib/page-modes';
import { STAMP_STYLE_HINTS, STAMP_STYLE_LABELS, STAMP_STYLES } from '@/features/profiles/lib/stamp-style';
import type { PageMode } from '@/features/profiles/types';
import { cn } from '@/lib/utils';
import { useTypeSamplePdf } from '../hooks/use-type-sample-pdf';
import { useTypeStampsForm } from '../hooks/use-type-stamps-form';
import { MAX_STAMP_PAGES } from '../lib/doc-type-stamps';
import type { StampDialogProps } from '../types';

// Every stamp of a document type, placed to scale over the type's own PDF
export const StampDialog = ({ logos, ...input }: StampDialogProps): JSX.Element => {
  const { tenant, row, onClose, onChanged } = input;
  const f = useTypeStampsForm(input);
  const sample = useTypeSamplePdf(tenant.id, row.code, row.hasPdf);
  const { style, values: v } = f;
  const off = f.busy || !v.own;
  // The engine draws the label only next to the entity's own logo
  const canLabel = tenant.logo_label !== undefined && !!logos.firma;

  return (
    <Dialog open onOpenChange={(o): void => (!o && !f.busy ? onClose() : undefined)}>
      <DialogContent className="max-h-[96dvh] overflow-y-auto sm:max-w-[min(96vw,84rem)] lg:h-[96dvh] lg:overflow-hidden">
        <form onSubmit={f.submit} className="flex min-h-0 flex-col gap-4">
          <DialogHeader>
            <DialogTitle>Sellos · {row.typeName || row.code}</DialogTitle>
            <DialogDescription>Elige un sello y colócalo sobre la página. El SGD edita las mismas posiciones: los cambios de un lado se ven en el otro.</DialogDescription>
          </DialogHeader>

          <div className="grid min-h-0 flex-1 gap-5 lg:grid-cols-[20rem_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)]">
            <div className="min-h-0 space-y-4 lg:overflow-y-auto lg:pr-1">
              <div role="group" aria-label="Sello" className="grid grid-cols-2 gap-1.5">
                {STAMP_STYLES.map((s) => (
                  <button key={s} type="button" aria-pressed={s === style} onClick={(): void => f.setStyle(s)} className={cn('rounded-md border px-3 py-2 text-left transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50', s === style ? 'border-brand bg-brand-soft' : 'hover:bg-muted')}>
                    <span className="block text-xs font-semibold">{STAMP_STYLE_LABELS[s]}</span>
                    <span className="block text-[10px] text-muted-foreground">{f.drafts[s].own ? 'Posición propia' : s === 'firma' ? 'Por defecto' : 'Sin posición propia'}</span>
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-muted-foreground">{STAMP_STYLE_HINTS[style]}</p>

              <Checkbox checked={v.own} disabled={f.busy} onChange={(e): void => f.setValues({ own: e.target.checked })} label="Posición propia en este documento" description="Sin marcar, el sello va donde pida el SGD o en la posición por defecto." />
              {style === 'firma' && <Checkbox checked={f.label} disabled={f.busy || !canLabel} onChange={(e): void => f.setLabel(e.target.checked)} label="Agregar «| Firma Digital» junto al logo" description={canLabel ? 'El sello se ensancha. Es la misma opción de la pestaña Logos: vale para todos los documentos de la entidad.' : 'Sube primero el logo de la institución (pestaña Logos).'} />}

              <Field label="Hojas" htmlFor="stamp-pages-mode">
                <Select id="stamp-pages-mode" value={v.pageMode} disabled={off} onChange={(e): void => f.setValues({ pageMode: e.target.value as PageMode })}>
                  {PAGE_MODES.map((m) => (
                    <option key={m} value={m}>
                      {PAGE_MODE_LABELS[m]}
                    </option>
                  ))}
                </Select>
              </Field>
              {v.pageMode === 'list' && (
                <Field label="Páginas" htmlFor="stamp-pages" hint={`Por ejemplo 1, 3-5 · hasta ${MAX_STAMP_PAGES} páginas.`}>
                  <Input id="stamp-pages" value={v.pages} disabled={off} onChange={(e): void => f.setValues({ pages: e.target.value })} placeholder="1, 3-5" />
                </Field>
              )}
              <Checkbox checked={v.locked} disabled={off} onChange={(e): void => f.setValues({ locked: e.target.checked })} label="Posición fija" description="El SGD no puede mover el sello ni cambiar las hojas al firmar. Sin marcar, es solo la posición sugerida." />
            </div>

            <div className="min-h-0 lg:overflow-y-auto lg:pr-1">
              {sample.loading ? (
                <div className="flex h-64 items-center justify-center rounded-lg bg-muted">
                  <Loader2 size={20} className="animate-spin text-brand/50" />
                </div>
              ) : (
                <>
                  {sample.error && <p className="mb-2 text-xs text-warning">No se pudo cargar el PDF de este tipo: {sample.error}</p>}
                  {/* Placing the stamp gives it a position of its own */}
                  <PositionEditor fill value={v.own ? v.position : { x: 0, y: 0 }} onChange={(position): void => (f.busy ? undefined : f.setValues({ own: true, position }))} style={style} logo={logos[style] ?? null} label={f.label && canLabel} initialPdf={sample.pdf} />
                </>
              )}
            </div>
          </div>

          {f.error && (
            <p role="alert" className="text-xs text-destructive">
              {f.error}
            </p>
          )}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose} disabled={f.busy}>
              Cancelar
            </Button>
            {f.conflict ? (
              <Button
                type="button"
                variant="outline"
                className="gap-2"
                onClick={(): void => {
                  onChanged();
                  onClose();
                }}
              >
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
