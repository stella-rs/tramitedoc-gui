'use client';

import { Download, FlaskConical, FolderOpen, Loader2, RotateCcw } from 'lucide-react';
import type { JSX } from 'react';
import { PDFViewer } from '@/components/layout/pdf-viewer';
import { Button } from '@/components/ui/button';
import { FileDropZone } from '@/components/ui/file-drop-zone';
import { Field } from '@/components/ui/form';
import { CertificateSelect } from '@/features/systems/components/certificate-select';
import { TenantSelect } from '@/features/tenants/components/tenant-select';
import { useTestSignerView } from '../hooks/use-test-signer-view';
import type { TestSignerViewProps } from '../types';
import { AdvancedOptions } from './advanced-options';
import { MotivoSelect } from './motivo-select';
import { ProfileGuideSelect } from './profile-guide-select';
import { SignLogoPicker } from './sign-logo-picker';
import { TestSignResult } from './test-sign-result';

// Firmar with a server test certificate: only to check where and how the stamp lands
export const TestSignerView = ({ mode }: TestSignerViewProps): JSX.Element => {
  const v = useTestSignerView(mode);
  const signed = !!v.result?.pdf_base64;

  return (
    <div className="flex h-full min-h-0 flex-col rounded-xl border bg-card">
      <div className="flex items-center gap-3 rounded-t-xl border-b bg-muted/20 p-4">
        <div className="rounded-lg bg-warning/10 p-2 text-warning">
          <FlaskConical size={22} />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-base leading-none font-semibold">Firma de prueba en el servidor</h2>
          <p className="mt-1 truncate text-xs text-muted-foreground">{v.file?.name || 'Ningún documento seleccionado'} · sin validez legal</p>
        </div>
        {v.file && (
          <Button variant="ghost" size="sm" className="gap-1.5 text-xs" disabled={v.busy} onClick={(): void => void v.pickFile()}>
            <FolderOpen size={13} /> Cambiar PDF
          </Button>
        )}
      </div>

      <FileDropZone extensions={['pdf']} label="Suelta el PDF para la firma de prueba" disabled={v.busy} onFiles={([f]): void => void v.pickFile(f)} onReject={v.rejectFile} className="min-h-0 flex-1 overflow-auto p-6">
        <div className="grid h-full min-h-0 grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="flex min-h-[480px] flex-col gap-2 lg:col-span-7">
            {!v.file && (
              <Button variant="outline" size="sm" className="gap-2 self-start" onClick={(): void => void v.pickFile()}>
                <FolderOpen size={14} /> Elegir PDF…
              </Button>
            )}
            {v.result && <TestSignResult result={v.result} summary={v.resultSummary} />}
            <PDFViewer fileData={v.viewerBytes} className="flex-1" isPickingPosition={v.isPickingPos && !signed} onPagesLoaded={v.setPdfPageCount} stampSize={v.stampSize} onPositionSelected={v.handlePositionSelected} />
            {(v.fileError || v.error) && <p className="text-xs text-destructive">{v.fileError || v.error}</p>}
          </div>
          <div className="flex h-full flex-col space-y-4 overflow-y-auto pr-2 lg:col-span-5">
            <Field label="Entidad (opcional)" htmlFor="test-sign-tenant" hint="Usa sus certificados de prueba y sus logos; sin entidad, el certificado interno y el logo por defecto.">
              <TenantSelect id="test-sign-tenant" value={v.tenantId} disabled={v.busy} onChange={v.setTenantId} />
            </Field>
            <Field label="Certificado de prueba" htmlFor="test-sign-cert">
              <CertificateSelect id="test-sign-cert" options={v.certificateOptions} value={v.certificateChoice} disabled={v.busy} onChange={v.setCertificateChoice} />
            </Field>
            <SignLogoPicker logo={v.logo} defaultLabel={v.defaultLogoLabel} disabled={v.busy} />
            <ProfileGuideSelect id="test-sign-guide" guides={v.guides} value={v.profileId} disabled={v.busy} onChange={v.setProfileId} />
            {!v.profileId && mode === 'firma' && <MotivoSelect value={v.motivo} onChange={v.setMotivo} />}
            {!v.profileId && <AdvancedOptions pdfPageCount={v.pdfPageCount} pageMode={v.pageMode} onPageModeChange={v.setPageMode} selectedPages={v.selectedPages} onTogglePage={v.togglePage} stampPos={v.stampPos} onClearStamp={(): void => v.setStampPos({ x: 0, y: 0 })} isPickingPos={v.isPickingPos} onTogglePickingPos={v.togglePickingPos} />}
          </div>
        </div>
      </FileDropZone>

      <div className="flex flex-col-reverse gap-2 rounded-b-xl border-t bg-muted/20 p-4 sm:flex-row sm:items-center sm:justify-end">
        {signed ? (
          <>
            <Button variant="outline" className="gap-2" onClick={v.download}>
              <Download size={16} /> Descargar PDF de prueba
            </Button>
            <Button className="gap-2" onClick={v.again}>
              <RotateCcw size={16} /> Ajustar y probar de nuevo
            </Button>
          </>
        ) : (
          <Button onClick={v.sign} disabled={!v.canSign} className="gap-2 px-8 font-bold">
            {v.busy ? <Loader2 size={16} className="animate-spin" /> : <FlaskConical size={16} />} Firmar con certificado de prueba
          </Button>
        )}
      </div>
    </div>
  );
};
