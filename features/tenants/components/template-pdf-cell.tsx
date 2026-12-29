'use client';

import { Eye, FileText, Loader2, Trash2, Upload } from 'lucide-react';
import type { JSX } from 'react';
import { Button } from '@/components/ui/button';
import { FileDropZone } from '@/components/ui/file-drop-zone';
import { formatBytes } from '@/features/systems/lib/test-runs';
import type { TemplatePdfCellProps } from '../types';

// The PDF a document type is test-signed with: the uploaded one (the template with the guides drawn) or the one made from its .docx
export const TemplatePdfCell = ({ row, onUpload, onReject, onView, onDelete }: TemplatePdfCellProps): JSX.Element => {
  const { pdf, template } = row.type;
  return (
    <FileDropZone extensions={['pdf']} label="Suelta el PDF" disabled={row.pdfBusy} onFiles={([file]): void => onUpload(file)} onReject={onReject} className="min-w-36 space-y-1.5 rounded-md">
      {pdf ? (
        <p className="flex flex-wrap items-center gap-1.5 text-xs">
          <FileText size={13} className="shrink-0 text-brand" />
          <span className="max-w-32 truncate font-medium" title={pdf.filename}>
            {pdf.filename}
          </span>
          <span className="text-muted-foreground">{formatBytes(pdf.size_bytes)}</span>
        </p>
      ) : (
        <p className="text-xs text-muted-foreground">{template ? 'Generado del .docx' : 'Sin PDF'}</p>
      )}
      <div className="flex gap-1">
        <Button variant="outline" size="sm" className="h-7 gap-1 px-2 text-xs" disabled={row.pdfBusy} onClick={(): void => onUpload()}>
          {row.pdfBusy ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} />} {pdf ? 'Reemplazar' : 'Subir PDF'}
        </Button>
        {(pdf || template) && (
          <Button variant="ghost" size="icon" className="size-7" title="Ver PDF" disabled={row.pdfBusy} onClick={onView}>
            <Eye size={13} />
          </Button>
        )}
        {pdf && (
          <Button variant="ghost" size="icon" className="size-7 text-destructive" title="Eliminar PDF" disabled={row.pdfBusy} onClick={onDelete}>
            <Trash2 size={13} />
          </Button>
        )}
      </div>
      {row.pdfError && <p className="max-w-52 text-[11px] text-destructive">{row.pdfError}</p>}
    </FileDropZone>
  );
};
