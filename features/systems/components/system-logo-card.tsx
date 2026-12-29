import type { JSX } from 'react';
import { FileDropZone } from '@/components/ui/file-drop-zone';
import type { SystemLogoCardProps } from '../types';
import { LogoActions, LogoDetails, LogoOriginBadge, LogoPicture } from './logo-parts';

// One logo kind: what it's for, its image (own, inherited from the entity, or none), and upload/override/delete
export const SystemLogoCard = ({ card, disabled, onUpload, onReject, onDelete }: SystemLogoCardProps): JSX.Element => (
  <FileDropZone extensions={['png']} label={`Suelta el PNG para «${card.label}»`} disabled={disabled || card.busy} onFiles={([file]): void => onUpload(file)} onReject={onReject} className="flex flex-col gap-4 rounded-xl border bg-background p-5">
    <div className="flex items-start justify-between gap-2">
      <div className="min-w-0 space-y-1">
        <h3 className="text-sm font-semibold">{card.label}</h3>
        <p className="text-xs leading-5 text-muted-foreground">{card.usage}</p>
      </div>
      <LogoOriginBadge origin={card.origin} />
    </div>

    <LogoPicture card={card} size="card" />

    <LogoDetails card={card} />

    <LogoActions card={card} disabled={disabled} onUpload={onUpload} onDelete={onDelete} size="card" />
  </FileDropZone>
);
