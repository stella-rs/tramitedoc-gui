'use client';

import { Loader2 } from 'lucide-react';
import dynamic from 'next/dynamic';
import type { ComponentType, JSX } from 'react';
import type { PdfThumbnailProps } from '../types';

// pdf.js touches the DOM on import: loaded only in the browser, never prerendered
export const PdfThumbnail: ComponentType<PdfThumbnailProps> = dynamic(() => import('./pdf-thumbnail-client'), {
  ssr: false,
  loading: (): JSX.Element => (
    <span className="flex h-[78px] w-[56px] shrink-0 items-center justify-center rounded-md border bg-white shadow-sm">
      <Loader2 size={14} className="animate-spin text-muted-foreground" />
    </span>
  ),
});
