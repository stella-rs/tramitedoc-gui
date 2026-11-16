/* eslint-disable @next/next/no-img-element -- data: URL from the agent's disk; next/image adds nothing in a static export */
import { AlertCircle, ImageIcon, RotateCcw, Upload } from 'lucide-react';
import type { JSX } from 'react';
import { Button } from '@/components/ui/button';
import { FileDropZone } from '@/components/ui/file-drop-zone';
import type { LogoCardProps } from '../types';

// One stamp logo: preview, error and change/restore buttons
export const LogoCard = ({ kind, title, description, state, onChange, onReset, onReject }: LogoCardProps): JSX.Element => (
  <FileDropZone extensions={['png']} label={`Suelta el PNG para ${title.toLowerCase()}`} disabled={state.loading} onFiles={([file]): void => onChange(kind, file)} onReject={(m): void => onReject(kind, m)} className="flex flex-col gap-4 rounded-xl border bg-card p-6">
    <div className="space-y-1">
      <h3 className="text-sm font-bold">{title}</h3>
      <p className="text-xs text-muted-foreground">{description}</p>
    </div>

    <div className="flex h-32 items-center justify-center rounded-lg border border-dashed bg-muted/30 p-3">
      {state.loading ? (
        <div className="size-6 animate-pulse rounded bg-muted" />
      ) : state.data_url ? (
        <img src={state.data_url} alt={title} className="max-h-full max-w-full object-contain" />
      ) : (
        <div className="flex flex-col items-center gap-1 text-muted-foreground">
          <ImageIcon size={24} className="opacity-40" />
          <span className="text-[11px]">Sin logo configurado · arrastra un PNG</span>
        </div>
      )}
    </div>

    {state.error && (
      <p className="flex items-center gap-1.5 text-xs text-destructive">
        <AlertCircle size={12} className="shrink-0" /> {state.error}
      </p>
    )}

    <div className="flex gap-2">
      <Button variant="outline" size="sm" className="flex-1 gap-1.5" onClick={(): void => onChange(kind)}>
        <Upload size={13} /> Cambiar
      </Button>
      <Button variant="ghost" size="sm" className="gap-1.5" onClick={(): void => onReset(kind)}>
        <RotateCcw size={13} /> Restaurar
      </Button>
    </div>
  </FileDropZone>
);
