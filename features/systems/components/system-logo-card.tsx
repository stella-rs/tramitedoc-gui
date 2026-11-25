/* eslint-disable @next/next/no-img-element -- data: URL from the API; next/image adds nothing in a static export */
import { AlertCircle, ImageIcon, Loader2, Trash2, Upload } from 'lucide-react';
import type { JSX } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FileDropZone } from '@/components/ui/file-drop-zone';
import { formatDateTime } from '@/lib/format';
import { formatBytes } from '../lib/test-runs';
import type { SystemLogoCardProps } from '../types';

// One logo kind: what it's for, its image (own, inherited from the entity, or none), and upload/override/delete
export const SystemLogoCard = ({ card, disabled, onUpload, onReject, onDelete }: SystemLogoCardProps): JSX.Element => (
  <FileDropZone extensions={['png']} label={`Suelta el PNG para «${card.label}»`} disabled={disabled || card.busy} onFiles={([file]): void => onUpload(file)} onReject={onReject} className="flex flex-col gap-4 rounded-xl border bg-background p-5">
    <div className="flex items-start justify-between gap-2">
      <div className="min-w-0 space-y-1">
        <h3 className="text-sm font-semibold">{card.label}</h3>
        <p className="text-xs leading-5 text-muted-foreground">{card.usage}</p>
      </div>
      {card.origin === 'own' ? <Badge variant="success">Configurado</Badge> : card.origin === 'inherited' ? <Badge variant="secondary">Heredado de la entidad</Badge> : <Badge variant="outline">Sin logo</Badge>}
    </div>

    <div className="flex h-36 items-center justify-center rounded-lg border border-dashed bg-[image:repeating-conic-gradient(var(--muted)_0_25%,transparent_0_50%)] bg-[length:16px_16px] p-3">
      {card.busy || card.image?.status === 'loading' ? (
        <Loader2 size={18} className="animate-spin text-muted-foreground" />
      ) : card.image?.status === 'ready' ? (
        <img src={card.image.src} alt={`Logo ${card.label}`} className="max-h-full max-w-full object-contain" />
      ) : card.image?.status === 'failed' ? (
        <span className="flex flex-col items-center gap-1 text-center text-muted-foreground">
          <AlertCircle size={20} />
          <span className="text-[11px]">No se pudo cargar la imagen</span>
        </span>
      ) : (
        <span className="flex flex-col items-center gap-1 text-muted-foreground">
          <ImageIcon size={24} className="opacity-40" />
          <span className="text-[11px]">Sin logo · arrastra un PNG aquí</span>
        </span>
      )}
    </div>

    {card.logo && (
      <p className="text-[11px] text-muted-foreground">
        {card.origin === 'inherited' && 'Logo de la entidad · '}
        {card.logo.width}×{card.logo.height} px · {formatBytes(card.logo.size_bytes)} · {formatDateTime(card.logo.updated_at)}
      </p>
    )}
    {card.error && (
      <p role="alert" className="flex items-start gap-1.5 text-xs text-destructive">
        <AlertCircle size={12} className="mt-0.5 shrink-0" /> {card.error}
      </p>
    )}

    <div className="mt-auto flex gap-2">
      <Button variant="outline" size="sm" className="flex-1 gap-1.5" disabled={disabled || card.busy} onClick={(): void => onUpload()}>
        {card.busy ? <Loader2 size={13} className="animate-spin" /> : <Upload size={13} />} {card.origin === 'own' ? 'Reemplazar' : card.origin === 'inherited' ? 'Usar uno propio' : 'Subir PNG'}
      </Button>
      {card.origin === 'own' && (
        <Button variant="ghost" size="sm" className="gap-1.5 text-destructive" disabled={disabled || card.busy} onClick={onDelete} title={`Eliminar el logo de ${card.label}`}>
          <Trash2 size={13} /> Eliminar
        </Button>
      )}
    </div>
  </FileDropZone>
);
