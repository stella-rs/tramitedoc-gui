/* eslint-disable @next/next/no-img-element -- data: URL from the API; next/image adds nothing in a static export */
import { AlertCircle, ImageIcon, Loader2, Trash2, Upload } from 'lucide-react';
import type { JSX } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDateTime } from '@/lib/format';
import { cn } from '@/lib/utils';
import { formatBytes } from '../lib/test-runs';
import type { LogoActionsProps, LogoCardData, LogoOrigin, LogoPictureProps } from '../types';

// Pieces of a logo kind shared by its card and its table row

export const LogoOriginBadge = ({ origin }: { origin: LogoOrigin }): JSX.Element => (origin === 'own' ? <Badge variant="success">Configurado</Badge> : origin === 'inherited' ? <Badge variant="secondary">Heredado de la entidad</Badge> : <Badge variant="outline">Sin logo</Badge>);

// The image over a checkerboard (transparent PNG), or why there is none; the list size has no room for text
export const LogoPicture = ({ card, size }: LogoPictureProps): JSX.Element => {
  const inCard = size === 'card';
  return (
    <div className={cn('flex shrink-0 items-center justify-center border border-dashed bg-[image:repeating-conic-gradient(var(--muted)_0_25%,transparent_0_50%)]', inCard ? 'h-36 rounded-lg bg-[length:16px_16px] p-3' : 'h-14 w-20 rounded bg-[length:10px_10px] p-1')}>
      {card.busy || card.image?.status === 'loading' ? (
        <Loader2 size={18} className="animate-spin text-muted-foreground" />
      ) : card.image?.status === 'ready' ? (
        <img src={card.image.src} alt={`Logo ${card.label}`} className="max-h-full max-w-full object-contain" />
      ) : card.image?.status === 'failed' ? (
        <span title="No se pudo cargar la imagen" className="flex flex-col items-center gap-1 text-center text-muted-foreground">
          <AlertCircle size={20} />
          <span className={inCard ? 'text-[11px]' : 'sr-only'}>No se pudo cargar la imagen</span>
        </span>
      ) : (
        <span className="flex flex-col items-center gap-1 text-muted-foreground">
          <ImageIcon size={inCard ? 24 : 18} className="opacity-40" />
          {inCard && <span className="text-[11px]">Sin logo · arrastra un PNG aquí</span>}
        </span>
      )}
    </div>
  );
};

// Size and date of the logo, and the error of the last upload
export const LogoDetails = ({ card }: { card: LogoCardData }): JSX.Element => (
  <>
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
  </>
);

export const LogoActions = ({ card, disabled, size, onUpload, onDelete }: LogoActionsProps): JSX.Element => (
  <div className={cn('flex gap-2', size === 'card' ? 'mt-auto' : 'justify-end')}>
    <Button variant="outline" size="sm" className={cn('gap-1.5', size === 'card' && 'flex-1')} disabled={disabled || card.busy} onClick={(): void => onUpload()}>
      {card.busy ? <Loader2 size={13} className="animate-spin" /> : <Upload size={13} />} {card.origin === 'own' ? 'Reemplazar' : card.origin === 'inherited' ? 'Usar uno propio' : 'Subir PNG'}
    </Button>
    {card.origin === 'own' && (
      <Button variant="ghost" size="sm" className="gap-1.5 text-destructive" disabled={disabled || card.busy} onClick={onDelete} title={`Eliminar el logo de ${card.label}`}>
        <Trash2 size={13} /> Eliminar
      </Button>
    )}
  </div>
);
