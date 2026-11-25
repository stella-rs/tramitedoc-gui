'use client';

/* eslint-disable @next/next/no-img-element -- local preview of the picked PNG */
import { ImageIcon, Loader2, Upload, X } from 'lucide-react';
import { useMemo, type JSX } from 'react';
import { Button } from '@/components/ui/button';
import { FileDropZone } from '@/components/ui/file-drop-zone';
import { logoSrc } from '@/features/systems/lib/logos';
import type { SignLogoPickerProps } from '../types';

// Logo of this signature: an uploaded PNG (not stored) or the default one
export const SignLogoPicker = ({ logo: l, defaultLabel, hint, disabled }: SignLogoPickerProps): JSX.Element => {
  const src = useMemo(() => (l.logo ? logoSrc(l.logo.base64) : null), [l.logo]);
  return (
    <FileDropZone extensions={['png']} label="Suelta el PNG del logo" disabled={disabled || l.busy} onFiles={([file]): void => void l.pick(file)} onReject={l.reject} className="space-y-2 rounded-lg border p-3">
      <p className="text-xs font-bold">Logo del sello</p>
      <div className="flex items-center gap-3">
        <span className="flex size-12 shrink-0 items-center justify-center rounded border bg-muted/30">{l.busy ? <Loader2 size={14} className="animate-spin text-muted-foreground" /> : src ? <img src={src} alt="Logo de esta firma" className="max-h-full max-w-full object-contain" /> : <ImageIcon size={16} className="text-muted-foreground opacity-50" />}</span>
        <span className="min-w-0 flex-1 text-[11px] text-muted-foreground">{l.logo ? <span className="block truncate font-medium text-foreground">{l.logo.name}</span> : defaultLabel}</span>
        {l.logo ? (
          <Button type="button" variant="ghost" size="icon" className="size-7" title="Usar el logo por defecto" disabled={disabled} onClick={l.clear}>
            <X size={13} />
          </Button>
        ) : (
          <Button type="button" variant="outline" size="sm" className="h-7 gap-1 text-xs" disabled={disabled || l.busy} onClick={(): void => void l.pick()}>
            <Upload size={12} /> PNG
          </Button>
        )}
      </div>
      <p className="text-[10px] text-muted-foreground">Solo para esta firma: no se guarda. PNG de hasta 512 KB.</p>
      {l.logo && hint && <p className="text-[10px] text-muted-foreground">{hint}</p>}
      {l.error && <p className="text-[11px] text-destructive">{l.error}</p>}
    </FileDropZone>
  );
};
