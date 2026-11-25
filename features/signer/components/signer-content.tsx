'use client';

import { FolderOpen, Loader2 } from 'lucide-react';
import type { JSX } from 'react';
import { PDFViewer } from '@/components/layout/pdf-viewer';
import { Button } from '@/components/ui/button';
import { AgentDisconnected } from '@/features/agent/components/agent-disconnected';
import { IS_TAURI } from '@/lib/env';
import type { SignerContentProps } from '../types';
import { AdminLoginNotice } from './admin-login-notice';
import { AdvancedOptions } from './advanced-options';
import { CertificateList } from './certificate-list';
import { MotivoSelect } from './motivo-select';
import { ProfileGuideSelect } from './profile-guide-select';
import { SignLogoPicker } from './sign-logo-picker';
import { SignerTabSelector } from './signer-tab-selector';
import { SigningError } from './signing-error';
import { SigningLoading } from './signing-loading';

// Body of the signer: agent state, signing state, or the PDF plus the signing options
export const SignerContent = ({ mode, view }: SignerContentProps): JSX.Element => {
  const { state, pdf } = view;
  if (!view.isConnected) return <AgentDisconnected />;
  if (view.signingStatus === 'signing')
    return (
      <div className="flex h-full items-center justify-center">
        <SigningLoading />
      </div>
    );
  if (view.signingStatus === 'error')
    return (
      <div className="flex h-full items-center justify-center">
        <SigningError message={view.signErrorMessage} />
      </div>
    );

  const isQuick = state.activeTab === 'quick';
  return (
    <div className="grid h-full min-h-0 grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="flex min-h-[480px] flex-col gap-2 lg:col-span-7">
        {!view.localPath && (
          <Button variant="outline" size="sm" className="gap-2 self-start" onClick={(): void => void view.handlePickFile()} disabled={pdf.preparing}>
            {pdf.preparing ? <Loader2 size={14} className="animate-spin" /> : <FolderOpen size={14} />} Elegir PDF…
          </Button>
        )}
        {!view.localPath && <p className="text-[11px] text-muted-foreground">…o arrastra el PDF a esta zona.</p>}
        {!IS_TAURI && !view.localPath && <p className="text-[11px] text-muted-foreground">En el navegador el agente guarda una copia del PDF en su carpeta de documentos (y la abre con el visor del sistema) para poder firmarla; el firmado queda al lado con el sufijo [F].</p>}
        <PDFViewer fileData={view.viewerBytes} className="flex-1" isPickingPosition={state.isPickingPos} onPagesLoaded={state.setPdfPageCount} stampSize={view.stampSize} onPositionSelected={view.handlePositionSelected} />
        {pdf.error && <p className="text-xs text-destructive">{pdf.error}</p>}
      </div>
      <div className="flex h-full flex-col space-y-4 overflow-y-auto pr-2 lg:col-span-5">
        <SignerTabSelector mode={mode} activeTab={state.activeTab} onChange={state.setActiveTab} />
        <CertificateList tall={isQuick} {...view.certList} />
        {mode === 'firma' && !(view.profileId && !isQuick) && <MotivoSelect value={state.motivo} onChange={state.setMotivo} />}
        <SignLogoPicker logo={view.logo} defaultLabel="Logo por defecto del agente instalado" hint="Si el logo no aparece en el PDF firmado, actualiza el agente: los instalados lo reciben como archivo (el agente lo abre al recibirlo) y los nuevos en línea." />
        {!isQuick && (view.session.available ? <ProfileGuideSelect id="sign-guide" guides={view.guides} value={view.profileId} onChange={view.setProfileId} /> : <AdminLoginNotice session={view.session} what="usar los perfiles de firma como guía" />)}
        {!isQuick && !view.profileId && <AdvancedOptions pdfPageCount={state.pdfPageCount} pageMode={state.pageMode} onPageModeChange={state.setPageMode} selectedPages={state.selectedPages} onTogglePage={state.togglePage} stampPos={state.stampPos} onClearStamp={(): void => state.setStampPos({ x: 0, y: 0 })} isPickingPos={state.isPickingPos} onTogglePickingPos={(): void => state.setIsPickingPos((p) => !p)} />}
      </div>
    </div>
  );
};
