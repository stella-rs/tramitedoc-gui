'use client';

import { Loader2 } from 'lucide-react';
import dynamic from 'next/dynamic';
import type { ComponentType, JSX } from 'react';
import type { PositionEditorProps } from '../types';

// react-pdf/pdf.js touch the DOM on import: the editor loads only in the browser, never prerendered
export const PositionEditor: ComponentType<PositionEditorProps> = dynamic(() => import('./position-editor-canvas').then((m) => m.PositionEditorCanvas), {
  ssr: false,
  loading: (): JSX.Element => (
    <div className="flex h-64 items-center justify-center rounded-lg bg-secondary">
      <Loader2 size={20} className="animate-spin text-brand/50" />
    </div>
  ),
});
