'use client';

import { AlertCircle, FileText, FileX, Loader2 } from 'lucide-react';
import { useMemo, useState, type JSX } from 'react';
import { Document, Page } from 'react-pdf';
import { cn } from '@/lib/utils';
import { PDF_OPTIONS } from '@/lib/pdfjs';
import type { PdfThumbnailProps } from '../types';

const THUMB_WIDTH = 56;

// First page of a PDF as a small thumbnail (a button when it has onOpen); client-only (pdf.js): import through ./pdf-thumbnail
// suspense={false} everywhere: in Suspense mode react-pdf throws load errors to the nearest error boundary, and
// a damaged PDF (broken-xref) then remounts and reloads forever until the tab runs out of memory
const PdfThumbnailClient = ({ bytes, loading, failed, damaged = false, label, onOpen }: PdfThumbnailProps): JSX.Element => {
  const [renderFailed, setRenderFailed] = useState(false);
  // pdf.js detaches the buffer it receives, so it gets its own copy (and a stable object, or it reloads)
  const file = useMemo(() => (bytes ? { data: bytes.slice() } : null), [bytes]);
  const broken = failed || renderFailed;

  const content = damaged ? (
    <FileX size={18} className="text-muted-foreground" aria-hidden />
  ) : file && !broken ? (
    <Document file={file} options={PDF_OPTIONS} suspense={false} loading={<Loader2 size={14} className="animate-spin text-muted-foreground" />} onLoadError={(): void => setRenderFailed(true)} error={<FileText size={18} className="text-muted-foreground" />}>
      <Page pageNumber={1} width={THUMB_WIDTH} suspense={false} renderTextLayer={false} renderAnnotationLayer={false} onLoadError={(): void => setRenderFailed(true)} onRenderError={(): void => setRenderFailed(true)} />
    </Document>
  ) : loading ? (
    <Loader2 size={14} className="animate-spin text-muted-foreground" />
  ) : broken ? (
    <AlertCircle size={16} className="text-muted-foreground" />
  ) : (
    <FileText size={18} className="text-muted-foreground" />
  );
  const frame = 'relative flex h-[78px] w-[56px] shrink-0 items-center justify-center overflow-hidden rounded-md border bg-white shadow-sm transition';

  // Without onOpen the thumbnail is decorative: the row or card around it is what opens the preview
  if (!onOpen)
    return (
      <span aria-hidden className={cn(frame, 'group-hover:-translate-y-0.5 group-hover:shadow-md')}>
        {content}
      </span>
    );

  return (
    <button type="button" onClick={onOpen} disabled={!bytes} title={`Ver ${label}`} aria-label={`Ver ${label}`} className={cn(frame, 'outline-none focus-visible:ring-3 focus-visible:ring-ring/50 enabled:hover:-translate-y-0.5 enabled:hover:shadow-md disabled:cursor-default')}>
      {content}
    </button>
  );
};

export default PdfThumbnailClient;
