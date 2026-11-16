'use client';

import { Loader2 } from 'lucide-react';
import dynamic from 'next/dynamic';
import type { ComponentType, JSX } from 'react';
import type { PDFViewerProps } from './types';

// pdf.js touches the DOM on import: loaded only in the browser, never prerendered
export const PDFViewer: ComponentType<PDFViewerProps> = dynamic(() => import('./pdf-viewer-client'), {
  ssr: false,
  loading: (): JSX.Element => (
    <div className="flex h-full items-center justify-center rounded-lg border bg-muted/30">
      <Loader2 size={24} className="animate-spin text-brand/50" />
    </div>
  ),
});
