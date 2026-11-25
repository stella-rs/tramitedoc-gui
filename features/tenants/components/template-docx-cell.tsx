'use client';

import { Download, FileType2, Loader2, Trash2, Upload } from 'lucide-react';
import type { JSX } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FileDropZone } from '@/components/ui/file-drop-zone';
import { formatBytes } from '@/features/systems/lib/test-runs';
import type { TemplateDocxCellProps } from '../types';

// The .docx of one document type: its file, upload/replace (or drop), download and delete
export const TemplateDocxCell = ({ row, onUpload, onReject, onDownload, onDelete }: TemplateDocxCellProps): JSX.Element => {
  const t = row.type.template;
  return (
    <FileDropZone extensions={['docx']} label="Suelta el .docx" disabled={row.busy} onFiles={([file]): void => onUpload(file)} onReject={onReject} className="min-w-48 space-y-1.5 rounded-md">
      {t ? (
        <p className="flex flex-wrap items-center gap-1.5 text-xs">
          <FileType2 size={13} className="shrink-0 text-brand" />
          <span className="max-w-44 truncate font-medium" title={t.filename}>
            {t.filename}
          </span>
          <span className="text-muted-foreground">{formatBytes(t.size_bytes)}</span>
          {t.source === 'sgd' && <Badge variant="secondary">Importada del SGD</Badge>}
        </p>
      ) : (
        <p className="text-xs text-muted-foreground">Sin .docx</p>
      )}
      <div className="flex gap-1">
        <Button variant="outline" size="sm" className="h-7 gap-1 px-2 text-xs" disabled={row.busy} onClick={(): void => onUpload()}>
          {row.busy ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} />} {t ? 'Reemplazar' : 'Subir'}
        </Button>
        {t && (
          <>
            <Button variant="ghost" size="icon" className="size-7" title="Descargar .docx" disabled={row.busy} onClick={onDownload}>
              <Download size={13} />
            </Button>
            <Button variant="ghost" size="icon" className="size-7 text-destructive" title="Eliminar .docx" disabled={row.busy} onClick={onDelete}>
              <Trash2 size={13} />
            </Button>
          </>
        )}
      </div>
      {row.error && <p className="max-w-56 text-[11px] text-destructive">{row.error}</p>}
    </FileDropZone>
  );
};
