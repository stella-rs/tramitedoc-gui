'use client';

import { CheckCircle2, Loader2, Play, ShieldAlert, Square } from 'lucide-react';
import type { JSX, KeyboardEvent, MouseEvent } from 'react';
import { ApiErrorAlert } from '@/components/layout/api-error-alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/form';
import { EmptyRow, Table, Td, Th, THead, Tr } from '@/components/ui/table';
import { STAMP_STYLE_LABELS, STAMP_STYLES } from '@/features/profiles/lib/stamp-style';
import type { StampStyle } from '@/features/profiles/types';
import { formatDateTime } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useSystemTests } from '../hooks/use-system-tests';
import { caseKey, formatBytes } from '../lib/test-runs';
import type { SystemTestsProps } from '../types';
import { CertificateSelect } from './certificate-select';
import { OutdatedApiNotice } from './outdated-api-notice';
import { PdfPreviewDialog } from './pdf-preview-dialog';
import { PdfThumbnail } from './pdf-thumbnail';
import { TestResultCard } from './test-result-card';

// Pruebas tab: signs the bundled test PDFs and the entity's samples as this system (profiles or a stamp style) and checks the result
export const SystemTests = ({ apiKey, profiles, logos }: SystemTestsProps): JSX.Element => {
  const t = useSystemTests(apiKey, profiles, logos);

  return (
    <section aria-label="Pruebas de firma" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <p className="max-w-2xl text-sm text-muted-foreground">Firma las plantillas de prueba de la API{apiKey.tenant_id ? ' y las de su entidad' : ''} como este sistema, con sus perfiles y logos, y valida el PDF resultante. No usa la API key ni se registra en la auditoría.</p>
        <div className="flex items-center gap-2">
          {t.busy ? (
            <Button variant="outline" size="sm" className="gap-1.5" onClick={t.stop}>
              <Square size={13} /> Detener
            </Button>
          ) : null}
          <Button size="sm" className="gap-1.5" disabled={!t.canRun || t.templateRows.length === 0} onClick={t.runAll}>
            {t.busy ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}
            {t.progress ? `Ejecutando ${t.progress.done}/${t.progress.total}` : 'Ejecutar todas'}
          </Button>
        </div>
      </div>

      {t.templatesOutdated ? <OutdatedApiNotice /> : <ApiErrorAlert error={t.error} />}
      {t.pdfError &&
        (t.pdfError.outdated ? (
          <OutdatedApiNotice suffix="(Las vistas previas usan GET /api/admin/test-templates/<id>.)" />
        ) : (
          <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">
            No se pudieron cargar las vistas previas: {t.pdfError.error}
          </p>
        ))}
      {t.revoked && <p className="rounded-lg border border-warning/20 bg-warning/10 p-3 text-sm text-warning">Este sistema está revocado: no se pueden ejecutar pruebas.</p>}

      {t.certificate && (
        <div className="flex items-start gap-3 rounded-lg border bg-surface p-3 text-xs">
          <ShieldAlert size={16} className="mt-0.5 shrink-0 text-warning" />
          <div className="min-w-0 space-y-0.5">
            <p className="font-medium text-foreground">Certificado interno de prueba (sin valor legal)</p>
            <p className="truncate text-muted-foreground" title={t.certificate.subject}>
              {t.certificate.subject}
            </p>
            <p className="text-muted-foreground">
              Emisor: {t.certificate.issuer} · Vence: {formatDateTime(t.certificate.not_after)}. La cadena no es de confianza a propósito: una firma correcta se muestra como «CA de prueba».
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <label htmlFor="test-certificate" className="text-muted-foreground">
          Certificado
        </label>
        <CertificateSelect id="test-certificate" options={t.certificateOptions} value={t.certificateChoice} disabled={t.busy} onChange={t.setCertificateChoice} />
        <span className="text-muted-foreground">{t.certificateOptions.length > 1 ? 'Por defecto, el certificado de prueba más reciente de la entidad. El interno solo se usa si la entidad no tiene ninguno.' : 'La entidad no tiene certificados de prueba: se usa el interno.'}</span>
      </div>

      <fieldset className="space-y-3 rounded-xl border bg-background p-4">
        <legend className="px-1 text-sm font-medium">Firmar con</legend>
        <div className="flex flex-wrap gap-2">
          {t.profileChips.map((chip) => (
            <button key={chip.id ?? 'none'} type="button" aria-pressed={chip.selected} disabled={t.busy} onClick={(): void => t.toggleProfile(chip.id)} className={cn('inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60', chip.selected ? 'border-brand/40 bg-brand-soft text-brand' : 'text-foreground/80 hover:bg-accent')}>
              {chip.selected ? <CheckCircle2 size={13} /> : <span aria-hidden="true" className="size-[13px] rounded-full border" />}
              {chip.name}
              {chip.scope && <span className="text-[10px] text-muted-foreground">{chip.scope}</span>}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <label htmlFor="test-no-profile-style" className={cn('text-muted-foreground', !t.noProfileSelected && 'opacity-60')}>
            Tipo de sello sin perfil
          </label>
          <Select id="test-no-profile-style" className="h-8 w-auto text-xs" value={t.noProfileStyle} disabled={t.busy || !t.noProfileSelected} onChange={(e): void => t.setNoProfileStyle(e.target.value as StampStyle)}>
            {STAMP_STYLES.map((s) => (
              <option key={s} value={s}>
                {STAMP_STYLE_LABELS[s]}
              </option>
            ))}
          </Select>
          <span className="text-muted-foreground">Prueba cada logo del sistema sin crear perfiles.</span>
        </div>
        {t.noProfiles && <p className="text-xs text-muted-foreground">Este sistema no tiene perfiles propios ni hay perfiles globales.</p>}
      </fieldset>

      <div className="space-y-2">
        <h3 className="text-sm font-medium">Plantillas</h3>
        <Table>
          <THead>
            <tr>
              <Th>Plantilla</Th>
              <Th>Páginas</Th>
              <Th>Tamaño</Th>
              <Th>Resultado</Th>
              <Th className="text-right">Acción</Th>
            </tr>
          </THead>
          <tbody>
            {t.templatesLoading && !t.templatesLoaded ? (
              <EmptyRow colSpan={5}>
                <Loader2 size={18} className="mx-auto animate-spin text-brand" />
              </EmptyRow>
            ) : t.templateRows.length === 0 ? (
              <EmptyRow colSpan={5}>La API no trae plantillas de prueba.</EmptyRow>
            ) : (
              t.templateRows.map(({ template, pdf, summary }) => {
                const openable = pdf?.status === 'ready';
                return (
                  <Tr
                    key={template.id}
                    tabIndex={openable ? 0 : undefined}
                    aria-label={openable ? `Ver ${template.name}` : undefined}
                    className={openable ? 'group cursor-pointer focus-visible:bg-surface focus-visible:outline-none' : undefined}
                    onClick={openable ? (): void => t.previewTemplate(template) : undefined}
                    onKeyDown={(e: KeyboardEvent<HTMLTableRowElement>): void => {
                      if (!openable || e.target !== e.currentTarget || (e.key !== 'Enter' && e.key !== ' ')) return;
                      e.preventDefault();
                      t.previewTemplate(template);
                    }}
                  >
                    <Td>
                      <div className="flex items-center gap-3">
                        <PdfThumbnail label={template.name} bytes={openable ? pdf.bytes : null} loading={!pdf || pdf.status === 'loading'} failed={pdf?.status === 'failed'} damaged={template.expect === 'rejected'} />
                        <div className="min-w-0">
                          <p className="font-medium group-hover:underline">{template.name}</p>
                          <p className="text-xs text-muted-foreground">{template.description}</p>
                          {template.source === 'tenant' && (
                            <Badge variant="secondary" className="mt-1">
                              Plantilla de la entidad
                            </Badge>
                          )}
                          {template.expect === 'rejected' && (
                            <Badge variant="outline" className="mt-1">
                              Prueba negativa: debe rechazarse
                            </Badge>
                          )}
                        </div>
                      </div>
                    </Td>
                    <Td className="text-xs">{template.pages}</Td>
                    <Td className="text-xs whitespace-nowrap">{formatBytes(template.size_bytes)}</Td>
                    <Td className="text-xs whitespace-nowrap">
                      {summary.total === 0 ? (
                        <span className="text-muted-foreground">Sin ejecutar</span>
                      ) : (
                        <span className="flex flex-wrap gap-1">
                          {summary.passed > 0 && <Badge variant="success">{summary.passed} correcta(s)</Badge>}
                          {summary.failed > 0 && <Badge variant="destructive">{summary.failed} con error</Badge>}
                          {summary.running > 0 && <Badge variant="secondary">Ejecutando</Badge>}
                        </span>
                      )}
                    </Td>
                    <Td className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1.5"
                        disabled={!t.canRun}
                        onClick={(e: MouseEvent): void => {
                          e.stopPropagation();
                          t.runTemplate(template.id);
                        }}
                      >
                        <Play size={13} /> Probar
                      </Button>
                    </Td>
                  </Tr>
                );
              })
            )}
          </tbody>
        </Table>
      </div>

      {t.results.length > 0 && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <h3 className="font-medium">Resultados</h3>
            <Badge variant="success">{t.summary.passed} correcta(s)</Badge>
            {t.summary.failed > 0 && <Badge variant="destructive">{t.summary.failed} con error</Badge>}
            {t.summary.running > 0 && <Badge variant="secondary">{t.summary.running} en curso</Badge>}
            <Button variant="ghost" size="sm" className="ml-auto h-7 text-xs" disabled={t.busy} onClick={t.clearResults}>
              Limpiar
            </Button>
          </div>
          <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
            {t.results.map((row) => (
              <TestResultCard key={caseKey(row.testCase)} row={row} onOpen={(): void => t.previewResult(row)} onDownload={(): void => t.downloadResult(row)} />
            ))}
          </div>
        </div>
      )}
      <PdfPreviewDialog doc={t.preview} onClose={t.closePreview} />
    </section>
  );
};
