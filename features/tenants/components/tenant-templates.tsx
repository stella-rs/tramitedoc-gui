'use client';

import { Download, Loader2, Play, Trash2 } from 'lucide-react';
import type { JSX } from 'react';
import { ApiErrorAlert } from '@/components/layout/api-error-alert';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { EmptyRow, Table, Td, Th, THead, Tr } from '@/components/ui/table';
import { CardsHeader, ViewToggle } from '@/components/ui/view-toggle';
import { CertificateKeyDialog } from '@/features/certificates/components/certificate-key-dialog';
import { OutdatedApiNotice } from '@/features/systems/components/outdated-api-notice';
import { PdfPreviewDialog } from '@/features/systems/components/pdf-preview-dialog';
import { TestVerdictBadge } from '@/features/systems/components/test-verdict-badge';
import { useViewMode } from '@/hooks/use-view-mode';
import { formatDateTime } from '@/lib/format';
import { useTenantTemplates } from '../hooks/use-tenant-templates';
import type { TemplateRow, TemplateRowParts, TenantTemplatesProps } from '../types';
import { TemplateCard } from './template-card';
import { TemplateDocxCell } from './template-docx-cell';
import { TemplatePdfCell } from './template-pdf-cell';
import { TemplatePreviewDialog } from './template-preview-dialog';
import { TemplateSyncBadge } from './template-sync-badge';
import { TemplateThumbnail } from './template-thumbnail';
import { TestSignDialog } from './test-sign-dialog';
import { TypeGuideCell } from './type-guide-cell';

const OUTDATED = 'Esta versión de tramitedoc-api aún no gestiona las plantillas del SGD. Actualiza y reinicia la API.';

// Plantillas tab, as a list or cards: one item per SGD document type with its .docx, status in the SGD, PDF, stamp and a test run
export const TenantTemplates = ({ tenant, types, samples, systems }: TenantTemplatesProps): JSX.Element => {
  const t = useTenantTemplates(tenant, types, samples, systems);
  const view = useViewMode('templates-view');

  if (t.outdated) return <OutdatedApiNotice message={OUTDATED} />;

  // The same controls in both views
  const rowParts = (row: TemplateRow): TemplateRowParts => ({
    thumbnail: (size): JSX.Element => (
      <TemplateThumbnail size={size} tenantRef={tenant.id} code={row.type.code} template={row.type.template} label={row.type.name} onOpen={(): void => t.previewDocx({ code: row.type.code, title: `${row.type.name} · Plantilla`, filename: row.type.template?.filename ?? '' })} />
    ),
    docx: <TemplateDocxCell row={row} onUpload={(f): void => t.uploadDocx(row.type.code, f)} onReject={(m): void => t.rejectDocx(row.type.code, m)} onDownload={(): void => t.downloadDocx(row.type.code)} onDelete={(): void => t.askDeleteDocx(row.type.code)} />,
    pdf: <TemplatePdfCell row={row} onUpload={(f): void => t.uploadPdf(row.type.code, f)} onReject={(m): void => t.rejectPdf(row.type.code, m)} onView={(): void => t.viewPdf(row.type.code)} onDelete={(): void => t.askDeletePdf(row.type.code)} />,
    guide: <TypeGuideCell row={row} onChange={(g): void => t.setGuide(row.type.code, g)} />,
    test: (
      <div className="flex flex-col items-end gap-1.5">
      <Button variant="outline" size="sm" className="gap-1.5" title={row.type.template || row.type.pdf ? undefined : 'Sube primero la plantilla .docx o un PDF'} disabled={!(row.type.template || row.type.pdf) || row.pdfBusy || row.busy || !t.canTest || row.result?.state.status === 'running'} onClick={(): void => t.test(row.type.code)}>
        {row.result?.state.status === 'running' ? <Loader2 size={13} className="animate-spin" /> : <Play size={13} />} Probar
      </Button>
      {row.result && (
        <button type="button" title="Ver resultado" className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50" onClick={(): void => t.showResult(row.type.code)}>
          <TestVerdictBadge state={row.result.state} />
        </button>
      )}
      </div>
    ),
  });

  return (
    <section aria-label="Plantillas" className="space-y-4">
      <ApiErrorAlert error={t.error} />
      {t.testHint && <p className="text-xs text-muted-foreground">{t.testHint}</p>}

      {t.emptyCatalog ? (
        <p className="rounded-lg border border-warning/20 bg-warning/10 p-4 text-sm text-warning">El SGD aún no envió sus tipos de documento: sincroniza desde el SGD (Configuración → Firma Digital → Sincronizar).</p>
      ) : (
        <>
          {view.mode === 'cards' && t.loaded ? (
            <>
              <CardsHeader title="Tipo de documento" view={view} />
              <div className="grid gap-3 lg:grid-cols-2 2xl:grid-cols-3">
                {t.rows.map((row) => (
                  <TemplateCard key={row.type.code} row={row} parts={rowParts(row)} />
                ))}
              </div>
            </>
          ) : (
            <Table className="[&_td]:px-3 [&_th]:px-3">
              <THead>
                <tr>
                  <Th>Tipo de documento</Th>
                  <Th>Plantilla .docx</Th>
                  <Th>PDF con guías</Th>
                  <Th>Sello</Th>
                  <Th>
                    <div className="flex items-center justify-end gap-3">
                      Prueba
                      <ViewToggle {...view} />
                    </div>
                  </Th>
                </tr>
              </THead>
              <tbody>
                {t.loading && !t.loaded ? (
                  <EmptyRow colSpan={5}>
                    <Loader2 size={18} className="mx-auto animate-spin text-brand" />
                  </EmptyRow>
                ) : (
                  t.rows.map((row) => {
                    const parts = rowParts(row);
                    return (
                      <Tr key={row.type.code} className="align-top">
                        <Td>
                          <div className="flex items-start gap-3">
                            {parts.thumbnail('list')}
                            <div>
                              <p className="font-medium">{row.type.name}</p>
                              <p className="font-mono text-[11px] whitespace-nowrap text-muted-foreground">
                                {row.type.code}
                                {row.type.group && ` · ${row.type.group}`}
                                {!row.type.active && ' · inactivo'}
                              </p>
                              <div className="mt-1.5">
                                <TemplateSyncBadge state={row.sync} />
                              </div>
                            </div>
                          </div>
                        </Td>
                        <Td>
                          {parts.docx}
                        </Td>
                        <Td>
                          {parts.pdf}
                        </Td>
                        <Td>
                          {parts.guide}
                        </Td>
                        <Td className="text-right">
                          {parts.test}
                        </Td>
                      </Tr>
                    );
                  })
                )}
              </tbody>
            </Table>
          )}
        </>
      )}
      {t.catalogUpdatedAt && <p className="text-xs text-muted-foreground">Catálogo del SGD actualizado {formatDateTime(t.catalogUpdatedAt)}.</p>}

      {t.orphans.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium">Huérfanas</h3>
          <p className="text-xs text-muted-foreground">Plantillas de tipos que ya no están en el catálogo del SGD.</p>
          <ul className="divide-y rounded-lg border text-xs">
            {t.orphans.map((o) => (
              <li key={o.code ?? o.sha256} className="flex flex-wrap items-center gap-2 px-3 py-2">
                <TemplateThumbnail size="list" tenantRef={tenant.id} code={o.code} template={o} label={o.code ?? o.filename} onOpen={(): void => t.previewDocx({ code: o.code as string, title: `${o.code} · Plantilla`, filename: o.filename })} />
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

      {t.oldSamples.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium">Otros PDF de prueba</h3>
          <p className="text-xs text-muted-foreground">PDF sin tipo de documento: se firman en «Pruebas».</p>
          <ul className="divide-y rounded-lg border text-xs">
            {t.oldSamples.map((s) => (
              <li key={s.id} className="flex items-center gap-2 px-3 py-2">
                <span className="min-w-0 flex-1 truncate font-medium">{s.name}</span>
                <span className="text-muted-foreground">{s.filename}</span>
                <Button variant="ghost" size="icon" className="size-7 text-destructive" title="Eliminar" onClick={(): void => t.askDeleteSample(s)}>
                  <Trash2 size={13} />
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <TemplatePreviewDialog tenantRef={tenant.id} target={t.docxPreview} onClose={t.closeDocxPreview} />
      <CertificateKeyDialog {...t.keyDialog} />
      <TestSignDialog row={t.shownResult} onClose={t.closeResult} onDownload={t.downloadResult} />
      <PdfPreviewDialog doc={t.preview} onClose={t.closePreview} />
      <ConfirmDialog open={!!t.deletingDocx} onOpenChange={(o): void => (!o ? t.cancelDeleteDocx() : undefined)} title="Eliminar plantilla" destructive confirmLabel="Eliminar" description={<p>Se borra el .docx de «{t.deletingDocx}» de tramitedoc. El SGD dejará de recibirlo al sincronizar.</p>} onConfirm={t.confirmDeleteDocx} />
      <ConfirmDialog open={!!t.deletingPdf} onOpenChange={(o): void => (!o ? t.cancelDeletePdf() : undefined)} title="Eliminar PDF" destructive confirmLabel="Eliminar" description={<p>Se borra «{t.deletingPdf?.pdf?.filename}» de {t.deletingPdf?.name}. {t.deletingPdf?.template ? 'Las pruebas vuelven a usar el PDF generado del .docx.' : 'El tipo queda sin PDF para probar.'}</p>} onConfirm={t.confirmDeletePdf} />
      <ConfirmDialog open={!!t.deletingSample} onOpenChange={(o): void => (!o ? t.cancelDeleteSample() : undefined)} title="Eliminar PDF de prueba" destructive confirmLabel="Eliminar" description={<p>«{t.deletingSample?.name}» se borra de tramitedoc. No afecta a las plantillas.</p>} onConfirm={t.confirmDeleteSample} />
    </section>
  );
};
