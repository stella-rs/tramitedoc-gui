import { FileCheck2, FileX, Loader2 } from 'lucide-react';
import type { JSX } from 'react';
import { cn } from '@/lib/utils';
import type { TestResultThumbProps } from '../types';
import { PdfThumbnail } from './pdf-thumbnail';

const FRAME = 'flex h-[78px] w-[56px] shrink-0 items-center justify-center rounded-md border';

// A result's signed PDF (first page), or an icon when there is nothing to show
export const TestResultThumb = ({ thumb, label }: TestResultThumbProps): JSX.Element => {
  if (thumb.kind === 'pdf') return <PdfThumbnail bytes={thumb.bytes} label={label} />;
  if (thumb.kind === 'running')
    return (
      <span aria-hidden className={cn(FRAME, 'bg-surface')}>
        <Loader2 size={16} className="animate-spin text-muted-foreground" />
      </span>
    );
  return thumb.kind === 'rejected' ? (
    <span aria-hidden title="Rechazado como se esperaba" className={cn(FRAME, 'border-success/30 bg-success/10 text-success')}>
      <FileCheck2 size={20} />
    </span>
  ) : (
    <span aria-hidden title="Sin PDF firmado" className={cn(FRAME, 'border-destructive/30 bg-destructive/10 text-destructive')}>
      <FileX size={20} />
    </span>
  );
};
