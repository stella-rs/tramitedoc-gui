'use client';

import { Download, FileX, Loader2 } from 'lucide-react';
import { useMemo, type JSX } from 'react';
import { ApiErrorAlert } from '@/components/layout/api-error-alert';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { base64ToBytes } from '@/lib/bytes';
import { saveFile } from '@/lib/save-file';
import { useDocxView } from '../hooks/use-docx-view';
import { useGetTemplate } from '../hooks/use-get-template';
import { DOCX_MIME } from '../lib/document-templates';
import type { DocxViewProps, TemplatePreviewBodyProps, TemplatePreviewDialogProps } from '../types';

const Loading = (): JSX.Element => (
  <div className="absolute inset-0 flex items-center justify-center">
    <Loader2 size={24} className="animate-spin text-primary" />
  </div>
);

const DocxView = ({ bytes }: DocxViewProps): JSX.Element => {
  const { hostRef, status } = useDocxView(bytes);
  return (
    <>
      {status === 'rendering' && <Loading />}
      {status === 'failed' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-6 text-center">
          <FileX size={32} className="text-muted-foreground" />
          <p className="text-sm font-medium">No se pudo mostrar la plantilla</p>
          <p className="max-w-sm text-xs text-muted-foreground">El .docx puede estar dañado. Descárgalo para revisarlo en Word.</p>
        </div>
      )}
      <div ref={hostRef} hidden={status !== 'ready'} />
    </>
  );
};

// Mounted only while the dialog is open, so each opening shows the current file
const PreviewBody = ({ tenantRef, code }: TemplatePreviewBodyProps): JSX.Element => {
  const { data, error } = useGetTemplate(tenantRef, code);
  const bytes = useMemo(() => (data ? base64ToBytes(data.docx_base64) : null), [data]);
  return (
    <>
      <div className="relative min-h-0 flex-1 overflow-auto rounded-lg border bg-muted">{error ? <ApiErrorAlert error={error} className="m-4" /> : bytes ? <DocxView bytes={bytes} /> : <Loading />}</div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] text-muted-foreground">Vista aproximada: Word puede mostrar fuentes y saltos de página algo distintos.</p>
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5"
          disabled={!bytes}
          onClick={(): void => {
            if (bytes) void saveFile(bytes, data?.filename || `${code}.docx`, 'docx', DOCX_MIME);
          }}
        >
          <Download size={14} /> Descargar
        </Button>
      </div>
    </>
  );
};

// Preview of a type's .docx, drawn in the browser
export const TemplatePreviewDialog = ({ tenantRef, target, onClose }: TemplatePreviewDialogProps): JSX.Element => (
  <Dialog open={!!target} onOpenChange={(open): void => (!open ? onClose() : undefined)}>
    <DialogContent className="flex h-[90vh] flex-col gap-3 sm:max-w-4xl">
      <DialogHeader className="pr-10">
        <DialogTitle>{target?.title ?? 'Vista previa'}</DialogTitle>
        <DialogDescription>{target?.filename ?? 'Plantilla .docx'}</DialogDescription>
      </DialogHeader>
      {target && <PreviewBody key={target.code} tenantRef={tenantRef} code={target.code} />}
    </DialogContent>
  </Dialog>
);
