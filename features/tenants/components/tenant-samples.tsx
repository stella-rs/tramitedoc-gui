'use client';

import { Eye, Info, Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import type { JSX } from 'react';
import { ApiErrorAlert } from '@/components/layout/api-error-alert';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { EmptyRow, Table, Td, Th, THead, Tr } from '@/components/ui/table';
import { OutdatedApiNotice } from '@/features/systems/components/outdated-api-notice';
import { PdfPreviewDialog } from '@/features/systems/components/pdf-preview-dialog';
import { PdfThumbnail } from '@/features/systems/components/pdf-thumbnail';
import { formatBytes } from '@/features/systems/lib/test-runs';
import { useTenantSamples } from '../hooks/use-tenant-samples';
import type { TenantSamplesProps } from '../types';
import { SampleDialog } from './sample-dialog';

const OUTDATED_SAMPLES = 'Esta versión de tramitedoc-api aún no guarda plantillas de prueba por entidad. Actualiza y reinicia la API para subirlas.';

// Plantillas de prueba tab: PDFs made from the entity's SGD templates, each with the guide it is signed with
export const TenantSamples = ({ tenant, samples, profiles, systems }: TenantSamplesProps): JSX.Element => {
  const s = useTenantSamples(tenant, samples, profiles, systems);

  if (s.outdated) return <OutdatedApiNotice message={OUTDATED_SAMPLES} />;

  return (
    <section aria-label="Plantillas de prueba" className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex max-w-2xl items-start gap-3 rounded-lg border bg-surface p-3 text-xs text-muted-foreground">
          <Info size={15} className="mt-0.5 shrink-0 text-brand" />
          <p>
            <strong className="text-foreground">Genera el PDF desde el SGD de la entidad (la plantilla del tipo de documento) y súbelo aquí.</strong> Vincula cada uno con su guía (un perfil de firma o un tipo de sello): la pestaña Pruebas los firma con ella como uno de los sistemas de la entidad.
          </p>
        </div>
        <Button size="sm" className="gap-1.5" onClick={(): void => s.setCreating(true)}>
          <Plus size={14} /> Subir plantilla
        </Button>
      </div>
      <ApiErrorAlert error={s.error} />

      <Table>
        <THead>
          <tr>
            <Th>Plantilla</Th>
            <Th>Páginas</Th>
            <Th>Tamaño</Th>
            <Th>Guía</Th>
            <Th className="text-right">Acciones</Th>
          </tr>
        </THead>
        <tbody>
          {s.loading && !s.loaded ? (
            <EmptyRow colSpan={5}>
              <Loader2 size={18} className="mx-auto animate-spin text-brand" />
            </EmptyRow>
          ) : s.rows.length === 0 ? (
            <EmptyRow colSpan={5}>Aún no hay plantillas: sube el PDF de cada tipo de documento del SGD.</EmptyRow>
          ) : (
            s.rows.map((row) => {
              const ready = row.pdf?.status === 'ready';
              return (
                <Tr key={row.sample.id}>
                  <Td>
                    <div className="flex items-center gap-3">
                      <PdfThumbnail label={row.sample.name} bytes={ready && row.pdf?.status === 'ready' ? row.pdf.bytes : null} loading={!row.pdf || row.pdf.status === 'loading'} failed={row.pdf?.status === 'failed'} onOpen={ready ? (): void => s.openPreview(row) : undefined} />
                      <div className="min-w-0">
                        <p className="font-medium">{row.sample.name}</p>
                        {row.sample.description && <p className="text-xs text-muted-foreground">{row.sample.description}</p>}
                        <p className="font-mono text-[11px] text-muted-foreground">{row.sample.filename}</p>
                      </div>
                    </div>
                  </Td>
                  <Td className="text-xs">{row.sample.pages}</Td>
                  <Td className="text-xs whitespace-nowrap">{formatBytes(row.sample.size_bytes)}</Td>
                  <Td className="text-xs">{row.guideLabel}</Td>
                  <Td>
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" className="size-8" title="Vista previa" disabled={!ready} onClick={(): void => s.openPreview(row)}>
                        <Eye size={14} />
                      </Button>
                      <Button variant="ghost" size="icon" className="size-8" title="Editar nombre, descripción y guía" onClick={(): void => s.setEditing(row.sample)}>
                        <Pencil size={14} />
                      </Button>
                      <Button variant="ghost" size="icon" className="size-8 text-destructive" title="Eliminar" onClick={(): void => s.setDeleting(row.sample)}>
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </Td>
                </Tr>
              );
            })
          )}
        </tbody>
      </Table>

      <SampleDialog tenant={tenant} open={s.creating || !!s.editing} sample={s.editing} guideGroups={s.guideGroups} onClose={(): void => (s.editing ? s.setEditing(null) : s.setCreating(false))} onSaved={s.reload} />
      <PdfPreviewDialog doc={s.preview} onClose={s.closePreview} />
      <ConfirmDialog open={!!s.deleting} onOpenChange={(o): void => (!o ? s.setDeleting(null) : undefined)} title="Eliminar plantilla" destructive confirmLabel="Eliminar" description={<p>«{s.deleting?.name}» se borra de la entidad y deja de usarse en las pruebas. Puedes volver a subirla cuando quieras.</p>} onConfirm={s.confirmDelete} />
    </section>
  );
};
