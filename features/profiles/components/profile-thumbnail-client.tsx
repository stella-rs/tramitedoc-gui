'use client';

import { Loader2 } from 'lucide-react';
import { useMemo, useState, type JSX } from 'react';
import { Document, Page } from 'react-pdf';
import { PDF_OPTIONS } from '@/lib/pdfjs';
import { cn } from '@/lib/utils';
import type { ProfileThumbnailProps } from '../types';

const WIDTH = 56;
const pct = (v: number): string => `${(v * 100).toFixed(2)}%`;

// Page 1 of the profile's template (or a blank A4) with the stamp drawn where it lands; client-only (pdf.js)
const ProfileThumbnailClient = ({ bytes, loading, box, label }: ProfileThumbnailProps): JSX.Element => {
  const [failed, setFailed] = useState(false);
  // pdf.js detaches the buffer it receives: its own stable copy
  const file = useMemo(() => (bytes ? { data: bytes.slice() } : null), [bytes]);

  return (
    <span role="img" aria-label={`Posición del sello de ${label}`} className="relative block h-[79px] w-[56px] shrink-0 overflow-hidden rounded-md border bg-white shadow-sm">
      {file && !failed ? (
        <Document file={file} options={PDF_OPTIONS} suspense={false} loading={null} error={null} onLoadError={(): void => setFailed(true)}>
          <Page pageNumber={1} width={WIDTH} suspense={false} loading={null} renderTextLayer={false} renderAnnotationLayer={false} onRenderError={(): void => setFailed(true)} />
        </Document>
      ) : loading ? (
        <span className="flex h-full items-center justify-center">
          <Loader2 size={12} className="animate-spin text-muted-foreground" />
        </span>
      ) : null}
      <span aria-hidden className={cn('absolute rounded-[1px] border', box.isDefault ? 'border-dashed border-brand/70 bg-brand-soft' : 'border-destructive bg-destructive/25')} style={{ left: pct(box.x), top: pct(box.y), width: pct(box.w), height: pct(box.h) }} />
    </span>
  );
};

export default ProfileThumbnailClient;
