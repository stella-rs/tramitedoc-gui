'use client';

import { Download, Eye, FileUp, Info, Link2, Loader2, Pencil, Play, Trash2 } from 'lucide-react';
import { useState, type JSX } from 'react';
import { ApiErrorAlert } from '@/components/layout/api-error-alert';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Select } from '@/components/ui/form';
import { EmptyRow, Table, Td, Th, THead, Tr } from '@/components/ui/table';
import { OutdatedApiNotice } from '@/features/systems/components/outdated-api-notice';
import { PdfPreviewDialog } from '@/features/systems/components/pdf-preview-dialog';
import { PdfThumbnail } from '@/features/systems/components/pdf-thumbnail';
import { TestResultCard } from '@/features/systems/components/test-result-card';
import { caseKey } from '@/features/systems/lib/test-runs';
import { formatDateTime } from '@/lib/format';
import { useTenantTemplates } from '../hooks/use-tenant-templates';
import type { TenantTemplatesProps } from '../types';
import { GuideSelect } from './guide-select';
import { SampleDialog } from './sample-dialog';
import { TemplateDocxCell } from './template-docx-cell';
import { TemplateSyncBadge } from './template-sync-badge';

const OUTDATED = 'Esta versión de tramitedoc-api aún no gestiona las plantillas del SGD. Actualiza y reinicia la API.';

// Plantillas tab: one row per SGD document type with its .docx, status in the SGD, test PDF, guide and a test run
export const TenantTemplates = ({ tenant, types, samples, profiles, systems }: TenantTemplatesProps): JSX.Element => {
  const t = useTenantTemplates(tenant, types, samples, profiles, systems);
  const [linkTo, setLinkTo] = useState<Record<string, string>>({});

  if (t.outdated) return <OutdatedApiNotice message={OUTDATED} />;
  const results = t.rows.flatMap((r) => (r.result ? [r.result] : []));

  return (
    <section aria-label="Plantillas" className="space-y-4">
      <p className="flex max-w-3xl items-start gap-3 rounded-lg border bg-surface p-3 text-xs text-muted-foreground">
        <Info size={15} className="mt-0.5 shrink-0 text-brand" />
        <span>Sube aquí la plantilla .docx de cada tipo: el SGD la descarga al sincronizar. El PDF de prueba (generado desde esa plantilla) y su guía sirven para probar la firma y para la vista previa en el SGD.</span>
      </p>
      <ApiErrorAlert error={t.error} />
      {t.testHint && <p className="text-xs text-muted-foreground">{t.testHint}</p>}

      {t.emptyCatalog ? (
        <p className="rounded-lg border border-warning/20 bg-warning/10 p-4 text-sm text-warning">El SGD aún no envió sus tipos de documento: sincroniza desde el SGD (Configuración → Firma Digital → Sincronizar).</p>
      ) : (
        <Table>
          <THead>
            <tr>
              <Th>Tipo de documento</Th>
              <Th>Plantilla .docx</Th>
              <Th>En el SGD</Th>
              <Th>PDF de prueba</Th>
              <Th>Guía</Th>
              <Th className="text-right">Prueba</Th>
            </tr>
          </THead>
          <tbody>
            {t.loading && !t.loaded ? (
              <EmptyRow colSpan={6}>
                <Loader2 size={18} className="mx-auto animate-spin text-brand" />
              </EmptyRow>
            ) : (
              t.rows.map((row) => {
                const ready = row.pdf?.status === 'ready';
                return (
                  <Tr key={row.type.code} className="align-top">
                    <Td>
                      <p className="font-medium">{row.type.name}</p>
                      <p className="font-mono text-[11px] text-muted-foreground">
                        {row.type.code}
                        {row.type.group && ` · ${row.type.group}`}
                        {!row.type.active && ' · inactivo'}
                      </p>
                    </Td>
                    <Td>
                      <TemplateDocxCell row={row} onUpload={(f): void => t.uploadDocx(row.type.code, f)} onReject={(m): void => t.rejectDocx(row.type.code, m)} onDownload={(): void => t.downloadDocx(row.type.code)} onDelete={(): void => t.askDeleteDocx(row.type.code)} />
                    </Td>
                    <Td>
                      <TemplateSyncBadge state={row.sync} />
                    </Td>
                    <Td>
                      {row.sample ? (
                        <div className="flex items-center gap-2">
                          <PdfThumbnail label={row.type.name} bytes={ready && row.pdf?.status === 'ready' ? row.pdf.bytes : null} loading={!row.pdf || row.pdf.status === 'loading'} failed={row.pdf?.status === 'failed'} onOpen={ready ? (): void => t.previewSample(row) : undefined} />
                          <div className="flex flex-col gap-0.5">
                            <Button variant="ghost" size="sm" className="h-6 justify-start gap-1 px-1.5 text-xs" disabled={!ready} onClick={(): void => t.previewSample(row)}>
                              <Eye size={12} /> Ver
                            </Button>
                            <Button variant="ghost" size="sm" className="h-6 justify-start gap-1 px-1.5 text-xs" onClick={(): void => t.openPdfDialog(row.type, row.sample)}>
                              <Pencil size={12} /> Editar
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 justify-start gap-1 px-1.5 text-xs text-destructive"
                              onClick={(): void => {
                                if (row.sample) t.askDeleteSample(row.sample);
                              }}
                            >
                              <Trash2 size={12} /> Eliminar
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <Button variant="outline" size="sm" className="h-7 gap-1 px-2 text-xs" onClick={(): void => t.openPdfDialog(row.type, null)}>
                          <FileUp size={12} /> Subir PDF
                        </Button>
                      )}
                    </Td>
                    <Td className="min-w-52">
                      <GuideSelect id={`guide-${row.type.code}`} value={row.guide} groups={t.guideGroups} disabled={!row.sample || row.busy} onChange={(g): void => t.setGuide(row.type.code, g)} />
                      {!row.sample && <p className="mt-1 text-[11px] text-muted-foreground">Sube primero el PDF de prueba.</p>}
                    </Td>
                    <Td className="text-right">
                      <Button variant="outline" size="sm" className="gap-1.5" disabled={!row.sample || !t.canTest || row.result?.state.status === 'running'} onClick={(): void => t.test(row.type.code)}>
                        {row.result?.state.status === 'running' ? <Loader2 size={13} className="animate-spin" /> : <Play size={13} />} Probar
                      </Button>
                    </Td>
                  </Tr>
                );
              })
            )}
          </tbody>
        </Table>
      )}
      {t.catalogUpdatedAt && <p className="text-xs text-muted-foreground">Catálogo del SGD actualizado {formatDateTime(t.catalogUpdatedAt)}.</p>}

      {results.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-medium">Resultados</h3>
          <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
            {results.map((r) => (
              <TestResultCard key={caseKey(r.testCase)} row={r} onOpen={(): void => t.previewResult(r)} onDownload={(): void => t.downloadResult(r)} />
            ))}
          </div>
        </div>
      )}

      {t.orphans.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium">Huérfanas</h3>
          <p className="text-xs text-muted-foreground">Plantillas de tipos que ya no están en el catálogo del SGD.</p>
          <ul className="divide-y rounded-lg border text-xs">
            {t.orphans.map((o) => (
              <li key={o.code ?? o.sha256} className="flex flex-wrap items-center gap-2 px-3 py-2">
                <span className="font-mono">{o.code ?? '—'}</span>
                <span className="min-w-0 flex-1 truncate">{o.filename}</span>
                <span className="text-muted-foreground">{formatDateTime(o.updated_at)}</span>
                {o.code && (
                  <>
                    <Button variant="ghost" size="icon" className="size-7" title="Descargar .docx" onClick={(): void => t.downloadDocx(o.code as string)}>
                      <Download size={13} />
                    </Button>
                    <Button variant="ghost" size="icon" className="size-7 text-destructive" title="Eliminar" onClick={(): void => t.askDeleteDocx(o.code as string)}>
                      <Trash2 size={13} />
                    </Button>
                  </>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {t.freeSamples.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium">Otros PDF de prueba</h3>
          <p className="text-xs text-muted-foreground">Subidos antes del catálogo del SGD: vincúlalos al tipo de documento que les corresponde.</p>
          {t.linkError && <p className="text-xs text-destructive">{t.linkError}</p>}
          <ul className="divide-y rounded-lg border text-xs">
            {t.freeSamples.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center gap-2 px-3 py-2">
                <span className="min-w-0 flex-1 truncate font-medium">{s.name}</span>
                <Select className="h-7 w-auto text-xs" aria-label={`Tipo para ${s.name}`} value={linkTo[s.id] ?? ''} onChange={(e): void => setLinkTo((cur) => ({ ...cur, [s.id]: e.target.value }))}>
                  <option value="">Elegir tipo…</option>
                  {t.linkableTypes.map((ty) => (
                    <option key={ty.code} value={ty.code}>
                      {ty.name}
                    </option>
                  ))}
                </Select>
                <Button variant="outline" size="sm" className="h-7 gap-1 px-2 text-xs" disabled={!linkTo[s.id]} onClick={(): void => t.linkSample(s.id, linkTo[s.id])}>
                  <Link2 size={12} /> Vincular
                </Button>
                <Button variant="ghost" size="icon" className="size-7 text-destructive" title="Eliminar" onClick={(): void => t.askDeleteSample(s)}>
                  <Trash2 size={13} />
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <SampleDialog tenant={tenant} open={!!t.dialog} sample={t.dialog?.sample ?? null} docType={t.dialog?.docType ?? null} guideGroups={t.guideGroups} onClose={t.closePdfDialog} onSaved={t.reload} />
      <PdfPreviewDialog doc={t.preview} onClose={t.closePreview} />
      <ConfirmDialog open={!!t.deletingDocx} onOpenChange={(o): void => (!o ? t.cancelDeleteDocx() : undefined)} title="Eliminar plantilla" destructive confirmLabel="Eliminar" description={<p>Se borra el .docx de «{t.deletingDocx}» de tramitedoc. El SGD dejará de recibirlo al sincronizar.</p>} onConfirm={t.confirmDeleteDocx} />
      <ConfirmDialog open={!!t.deletingSample} onOpenChange={(o): void => (!o ? t.cancelDeleteSample() : undefined)} title="Eliminar PDF de prueba" destructive confirmLabel="Eliminar" description={<p>«{t.deletingSample?.name}» se borra y deja de usarse en las pruebas y en la vista previa del SGD.</p>} onConfirm={t.confirmDeleteSample} />
    </section>
  );
};
