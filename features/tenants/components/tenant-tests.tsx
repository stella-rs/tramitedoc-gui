'use client';

import { KeyRound, Loader2, Play, Square } from 'lucide-react';
import type { JSX } from 'react';
import { ApiErrorAlert } from '@/components/layout/api-error-alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox, Select } from '@/components/ui/form';
import { CertificateKeyDialog } from '@/features/certificates/components/certificate-key-dialog';
import { CertificateSelect } from '@/features/systems/components/certificate-select';
import { PdfPreviewDialog } from '@/features/systems/components/pdf-preview-dialog';
import { TestResultCard } from '@/features/systems/components/test-result-card';
import { caseKey } from '@/features/systems/lib/test-runs';
import { isTenantTemplate } from '@/features/systems/lib/test-sign-body';
import { useTenantTests } from '../hooks/use-tenant-tests';
import type { TenantTestsProps } from '../types';

// Pruebas tab of an entity: signs its templates (each with its stamp) and, optionally, the SGD templates as its SGD
export const TenantTests = ({ tenant, systems, version, onCreateSgd }: TenantTestsProps): JSX.Element => {
  const t = useTenantTests(tenant, systems, version);

  return (
    <section aria-label="Pruebas de firma de la entidad" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <p className="max-w-2xl text-sm text-muted-foreground">Firma el PDF de cada plantilla de la entidad (el subido o el generado del .docx), con el sello elegido y en la posición que tiene su tipo en «Sellos», como su SGD (con los logos de la entidad), y valida cada PDF. No usa la API key; la prueba queda en la auditoría.</p>
        <div className="flex items-center gap-2">
          {t.busy && (
            <Button variant="outline" size="sm" className="gap-1.5" onClick={t.stop}>
              <Square size={13} /> Detener
            </Button>
          )}
          <Button size="sm" className="gap-1.5" disabled={!t.canRun} onClick={t.run}>
            {t.busy ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}
            {t.progress ? `Ejecutando ${t.progress.done}/${t.progress.total}` : `Ejecutar ${t.plan.length || ''}`.trim()}
          </Button>
        </div>
      </div>
      <ApiErrorAlert error={t.error} />
      {t.systemOptions.length === 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-warning/20 bg-warning/10 p-3 text-sm text-warning">
          <span>La entidad no tiene una credencial del SGD activa: créala para poder probar la firma.</span>
          <Button size="sm" className="gap-1.5" onClick={onCreateSgd}>
            <KeyRound size={14} /> Crear credencial del SGD
          </Button>
        </div>
      )}

      <fieldset className="grid gap-3 rounded-xl border bg-background p-4 text-xs sm:grid-cols-2">
        <legend className="px-1 text-sm font-medium">Firmar como</legend>
        {t.systemOptions.length > 1 ? (
          <label className="space-y-1.5">
            <span className="block text-muted-foreground">Credencial del SGD</span>
            <Select className="h-8 text-xs" value={t.systemId} disabled={t.busy} onChange={(e): void => t.setSystemId(e.target.value)}>
              {t.systemOptions.map((k, i) => (
                <option key={k.id} value={k.id}>
                  {k.name}
                  {i === 0 ? ' (en uso)' : ''}
                </option>
              ))}
            </Select>
          </label>
        ) : (
          <div className="space-y-1.5">
            <span className="block text-muted-foreground">Credencial del SGD</span>
            <p className="flex h-8 items-center text-sm font-medium">{t.systemOptions[0]?.name ?? '—'}</p>
          </div>
        )}
        <div className="space-y-1.5">
          <label htmlFor="tenant-test-certificate" className="block text-muted-foreground">
            Certificado de prueba
          </label>
          <CertificateSelect id="tenant-test-certificate" options={t.certificateOptions} value={t.certificateChoice} disabled={t.busy} onChange={t.setCertificateChoice} />
        </div>
        <Checkbox className="sm:col-span-2" label="Incluir las plantillas del SGD de la API" description="Las firma con el sello de firma en la posición por defecto." checked={t.includeBuiltin} disabled={t.busy} onChange={(e): void => t.setIncludeBuiltin(e.target.checked)} />
      </fieldset>

      <div className="space-y-2">
        <h3 className="text-sm font-medium">Se firmará</h3>
        {t.loading ? (
          <Loader2 size={18} className="animate-spin text-brand" />
        ) : t.plan.length === 0 ? (
          <p className="text-xs text-muted-foreground">La entidad no tiene plantillas .docx: súbelas en «Plantillas» o incluye las plantillas del SGD de la API.</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {t.plan.map((row) => (
              <li key={`${row.template.source ?? 'builtin'}:${row.template.id}`} className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs">
                <span className="font-medium">{row.name}</span>
                <span className="text-muted-foreground">· {row.stampLabel}</span>
                {!isTenantTemplate(row.template) && <Badge variant="outline">API</Badge>}
              </li>
            ))}
          </ul>
        )}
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
      <CertificateKeyDialog {...t.keyDialog} />
      <PdfPreviewDialog doc={t.preview} onClose={t.closePreview} />
    </section>
  );
};
