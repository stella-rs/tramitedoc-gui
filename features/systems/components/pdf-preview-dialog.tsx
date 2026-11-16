'use client';

import { Download, FileX } from 'lucide-react';
import { useState, type JSX } from 'react';
import { PDFViewer } from '@/components/layout/pdf-viewer';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { saveFile } from '@/lib/save-file';
import type { PdfPreviewDialogProps, PreviewDoc } from '../types';

// Full PDF preview (every page) with a download button
export const PdfPreviewDialog = ({ doc, onClose }: PdfPreviewDialogProps): JSX.Element => {
  // Keep the last document while the dialog animates out
  const [last, setLast] = useState<PreviewDoc | null>(doc);
  if (doc && doc !== last) setLast(doc);
  const shown = doc ?? last;

  return (
    <Dialog open={!!doc} onOpenChange={(open): void => (!open ? onClose() : undefined)}>
      <DialogContent className="flex h-[90vh] flex-col gap-3 sm:max-w-4xl">
        <DialogHeader className="pr-10">
          <DialogTitle>{shown?.title ?? 'Vista previa'}</DialogTitle>
          {shown?.description && <DialogDescription>{shown.description}</DialogDescription>}
        </DialogHeader>
        <div className="min-h-0 flex-1">
          {shown?.damaged ? (
            <div className="flex h-full flex-col items-center justify-center gap-2 rounded-lg border bg-muted/30 p-6 text-center">
              <FileX size={32} className="text-muted-foreground" />
              <p className="text-sm font-medium">PDF dañado a propósito</p>
              <p className="max-w-sm text-xs text-muted-foreground">Es la prueba negativa: su tabla xref está rota, así que no se puede mostrar. La API debe rechazarlo al firmar. Puedes descargarlo para inspeccionarlo.</p>
            </div>
          ) : (
            shown && <PDFViewer fileData={shown.bytes} className="h-full" />
          )}
        </div>
        {shown && (
          <div className="flex justify-end">
            <Button variant="outline" size="sm" className="gap-1.5" onClick={(): void => void saveFile(shown.bytes, shown.filename)}>
              <Download size={14} /> Descargar
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
