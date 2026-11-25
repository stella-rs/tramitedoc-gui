'use client';

import { AlertCircle, FileSearch, FolderOpen, Loader2, ShieldCheck, ShieldQuestion, ShieldX } from 'lucide-react';
import type { JSX } from 'react';
import { Button } from '@/components/ui/button';
import { AgentDisconnected } from '@/features/agent/components/agent-disconnected';
import { AdminLoginNotice } from '@/features/signer/components/admin-login-notice';
import type { ValidateContentProps } from '../types';
import { SignatureCard } from './signature-card';
import { ValidateCentered } from './validate-centered';

// Body of the validation panel: agent or login, picking, validating, error, no signatures or the result
export const ValidateContent = ({ view }: ValidateContentProps): JSX.Element => {
  if (view.source === 'agent' && !view.isConnected) return <AgentDisconnected />;
  if (view.source === 'server' && !view.session.available) return <AdminLoginNotice session={view.session} what="validar el PDF en el servidor" />;
  if (view.staging || view.validateStatus === 'validating') {
    return (
      <ValidateCentered>
        <Loader2 size={48} className="animate-spin text-brand" />
        <p className="text-sm text-muted-foreground">{view.staging ? 'Enviando el PDF al agente…' : 'Validando firmas…'}</p>
      </ValidateCentered>
    );
  }
  if (!view.file) {
    return (
      <ValidateCentered>
        <FileSearch size={48} className="text-muted-foreground opacity-40" />
        <p className="text-sm text-muted-foreground">Elige o arrastra aquí un PDF para revisar sus firmas digitales.</p>
        <Button variant="outline" size="sm" className="gap-2" onClick={(): void => void view.handlePickFile()}>
          <FolderOpen size={14} /> Elegir PDF…
        </Button>
      </ValidateCentered>
    );
  }
  if (view.validateStatus === 'error') {
    return (
      <ValidateCentered>
        <div className="rounded-full bg-destructive/10 p-4 text-destructive">
          <AlertCircle size={48} />
        </div>
        <h3 className="text-lg font-bold text-destructive">Error al validar</h3>
        <p className="mx-auto max-w-xs text-sm text-muted-foreground">{view.message || 'No se pudo leer el documento.'}</p>
      </ValidateCentered>
    );
  }
  if (view.validateStatus === 'done' && view.signatures.length === 0) {
    return (
      <ValidateCentered>
        <ShieldQuestion size={48} className="text-muted-foreground opacity-40" />
        <p className="text-sm text-muted-foreground">Este documento no tiene firmas digitales.</p>
      </ValidateCentered>
    );
  }
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      <div className={`flex items-center gap-3 rounded-lg border p-4 ${view.overallValid ? 'border-success/20 bg-success/10' : 'border-destructive/20 bg-destructive/10'}`}>
        {view.overallValid ? <ShieldCheck size={22} className="shrink-0 text-success" /> : <ShieldX size={22} className="shrink-0 text-destructive" />}
        <p className={`text-sm font-medium ${view.overallValid ? 'text-success' : 'text-destructive'}`}>{view.overallValid ? 'Todas las firmas del documento son válidas.' : 'El documento tiene una o más firmas inválidas.'}</p>
      </div>
      {view.signatures.map((sig, i) => (
        <SignatureCard key={`${sig.field_name}-${i}`} sig={sig} />
      ))}
    </div>
  );
};
