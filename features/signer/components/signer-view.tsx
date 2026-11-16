'use client';

import { CheckSquare, Download, FileCheck, FolderOpen } from 'lucide-react';
import type { JSX } from 'react';
import { Button } from '@/components/ui/button';
import { FileDropZone } from '@/components/ui/file-drop-zone';
import { useSignerView } from '../hooks/use-signer-view';
import type { SignerViewProps } from '../types';
import { PinModal } from './pin-modal';
import { SignerContent } from './signer-content';

// Firma / Visto Bueno of a PDF with the local agent
export const SignerView = ({ mode }: SignerViewProps): JSX.Element => {
  const view = useSignerView(mode);
  const { state, signingStatus } = view;

  return (
    <div className="flex h-full min-h-0 flex-col rounded-xl border bg-card">
      <div className="flex items-center gap-3 rounded-t-xl border-b bg-muted/20 p-4">
        <div className="rounded-lg bg-brand-soft p-2 text-brand">{mode === 'visto_bueno' ? <CheckSquare size={22} /> : <FileCheck size={22} />}</div>
        <div className="min-w-0 flex-1">
          <h2 className="text-base leading-none font-semibold">{mode === 'visto_bueno' ? 'Visto Bueno' : 'Firma Digital de Documento'}</h2>
          <p className="mt-1 truncate text-xs text-muted-foreground">{view.filename || 'Ningún documento seleccionado'}</p>
        </div>
        {view.localPath && (
          <Button variant="ghost" size="sm" className="gap-1.5 text-xs" onClick={(): void => void view.handlePickFile()} disabled={view.pdf.preparing}>
            <FolderOpen size={13} /> Cambiar PDF
          </Button>
        )}
      </div>

      <FileDropZone
        extensions={['pdf']}
        label="Suelta el PDF para firmarlo"
        disabled={!view.isConnected || view.pdf.preparing || view.signingStatus === 'signing'}
        onFiles={([file]): void => void view.handlePickFile(file)}
        onReject={view.pdf.reject}
        className="min-h-0 flex-1 overflow-auto p-6"
      >
        <SignerContent mode={mode} view={view} />
      </FileDropZone>

      <div className="flex flex-col-reverse gap-2 rounded-b-xl border-t bg-muted/20 p-4 sm:flex-row sm:items-center sm:justify-end">
        {view.saveMessage && (
          <p className={`min-w-0 truncate text-xs sm:mr-auto ${view.saveMessage.ok ? 'text-success' : 'text-destructive'}`} title={view.saveMessage.text}>
            {view.saveMessage.text}
          </p>
        )}
        {view.isConnected && signingStatus !== 'signing' && signingStatus !== 'success' && (
          <Button onClick={state.handleSign} disabled={!view.isFormValid} className="gap-2 px-8 font-bold">
            <FileCheck size={16} />
            {view.signLabel}
          </Button>
        )}
        {signingStatus === 'success' && view.signedBytes && (
          <Button variant="outline" className="gap-2" onClick={(): void => void view.handleSave()}>
            <Download size={16} /> Descargar firmado
          </Button>
        )}
        {signingStatus === 'success' && (
          <Button onClick={view.handleAccept} className="gap-2 px-8">
            <FileCheck size={16} /> Firmar otro documento
          </Button>
        )}
        {signingStatus === 'error' && (
          <Button onClick={view.resetSigningStatus} variant="secondary">
            Reintentar
          </Button>
        )}
      </div>

      <PinModal isOpen={state.showPinModal} onConfirm={state.handlePinConfirm} onCancel={(): void => state.setShowPinModal(false)} />
    </div>
  );
};
