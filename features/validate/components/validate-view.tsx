'use client';

import { FileSearch, FolderOpen } from 'lucide-react';
import type { JSX } from 'react';
import { Button } from '@/components/ui/button';
import { FileDropZone } from '@/components/ui/file-drop-zone';
import { useValidateView } from '../hooks/use-validate-view';
import { ValidateContent } from './validate-content';
import { ValidateSourceSwitch } from './validate-source-switch';

// Signature validation of a PDF with the local agent or the server
export const ValidateView = (): JSX.Element => {
  const view = useValidateView();

  return (
    <div className="flex h-full min-h-0 flex-col rounded-xl border bg-card">
      <div className="flex items-center gap-3 rounded-t-xl border-b bg-muted/20 p-4">
        <div className="rounded-lg bg-brand-soft p-2 text-brand">
          <FileSearch size={22} />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-base leading-none font-semibold">Validar Firmas</h2>
          <p className="mt-1 truncate text-xs text-muted-foreground">{view.filename || 'Ningún documento seleccionado'}</p>
        </div>
        <ValidateSourceSwitch value={view.source} onChange={view.setSource} />
        {view.file && (
          <Button variant="ghost" size="sm" className="gap-1.5 text-xs" onClick={(): void => void view.handlePickFile()}>
            <FolderOpen size={13} /> Cambiar PDF
          </Button>
        )}
      </div>
      <FileDropZone extensions={['pdf']} label="Suelta el PDF para validar sus firmas" disabled={view.staging || view.validateStatus === 'validating' || (view.source === 'agent' ? !view.isConnected : !view.session.available)} onFiles={([file]): void => void view.handlePickFile(file)} onReject={view.reject} className="min-h-0 flex-1 overflow-auto p-6">
        {view.error && (
          <p role="alert" className="mb-4 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-center text-xs text-destructive">
            {view.error}
          </p>
        )}
        <ValidateContent view={view} />
      </FileDropZone>
    </div>
  );
};
