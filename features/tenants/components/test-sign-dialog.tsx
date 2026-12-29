'use client';

import { CheckCircle2, Download, Loader2, XCircle } from 'lucide-react';
import { useState, type JSX } from 'react';
import { PDFViewer } from '@/components/layout/pdf-viewer';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { ResultRow } from '@/features/systems/types';
import type { TestSignDialogProps } from '../types';

// "Probar" of a document type: signing, then the outcome and the signed PDF
export const TestSignDialog = ({ row, onClose, onDownload }: TestSignDialogProps): JSX.Element => {
  // Keep the last result while the dialog animates out
  const [last, setLast] = useState<ResultRow | null>(row);
  if (row && row !== last) setLast(row);
  const shown = row ?? last;
  const running = shown?.state.status === 'running';
  const pdf = shown?.state.status === 'done' ? shown.state.pdf : null;

  return (
    <Dialog open={!!row} onOpenChange={(open): void => (!open ? onClose() : undefined)}>
      <DialogContent className={pdf ? 'flex h-[90vh] flex-col gap-3 sm:max-w-4xl' : 'sm:max-w-lg'}>
        <DialogHeader className="pr-10">
          <DialogTitle>{shown?.templateName} · Prueba de firma</DialogTitle>
          <DialogDescription>
            Sello: {shown?.stampLabel}, en la posición que tiene este tipo en «Sellos». Con certificado de prueba, sin valor legal.
          </DialogDescription>
        </DialogHeader>
        <div aria-live="polite">
          {running && (
            <p className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
              <Loader2 size={18} className="animate-spin text-brand" /> Firmando el documento…
            </p>
          )}
          {shown && !running && !shown.reason && (
            <p className="flex items-center gap-2 rounded-lg border border-success/20 bg-success/10 p-3 text-sm font-medium text-success">
              <CheckCircle2 size={18} className="shrink-0" /> Firma realizada con éxito
              {shown.result && <span className="font-normal">· {shown.result.pages_stamped === 1 ? '1 página sellada' : `${shown.result.pages_stamped} páginas selladas`}</span>}
            </p>
          )}
          {shown?.reason && (
            <div className="flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">
              <XCircle size={18} className="mt-px shrink-0" />
              <div className="min-w-0">
                <p className="font-medium">La prueba de firma falló</p>
                <p className="break-words">{shown.reason}</p>
              </div>
            </div>
          )}
        </div>
        {shown && pdf && (
          <>
            <div className="min-h-0 flex-1">
              <PDFViewer fileData={pdf} className="h-full" />
            </div>
            <div className="flex justify-end">
              <Button variant="outline" size="sm" className="gap-1.5" onClick={(): void => onDownload(shown)}>
                <Download size={14} /> Descargar PDF firmado
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};
