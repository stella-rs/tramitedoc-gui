import type { JSX } from 'react';
import { FileDropZone } from '@/components/ui/file-drop-zone';
import { Td, Tr } from '@/components/ui/table';
import type { SystemLogoCardProps } from '../types';
import { LogoActions, LogoDetails, LogoOriginBadge, LogoPicture } from './logo-parts';

// One logo kind in the list view, its image first; a PNG can be dropped on the image and name
export const LogoRow = ({ card, disabled, onUpload, onReject, onDelete }: SystemLogoCardProps): JSX.Element => (
  <Tr>
    <Td>
      <FileDropZone extensions={['png']} label="Suelta el PNG" disabled={disabled || card.busy} onFiles={([file]): void => onUpload(file)} onReject={onReject} className="flex min-w-64 items-center gap-3">
        <LogoPicture card={card} size="list" />
        <div className="min-w-0">
          <p className="font-medium">{card.label}</p>
          <p className="max-w-sm text-[11px] leading-4 text-muted-foreground">{card.usage}</p>
        </div>
      </FileDropZone>
    </Td>
    <Td>
      <div className="space-y-1">{card.logo || card.error ? <LogoDetails card={card} /> : <p className="text-[11px] text-muted-foreground">Arrastra un PNG a la miniatura</p>}</div>
    </Td>
    <Td className="whitespace-nowrap">
      <LogoOriginBadge origin={card.origin} />
    </Td>
    <Td className="text-right">
      <LogoActions card={card} disabled={disabled} onUpload={onUpload} onDelete={onDelete} size="list" />
    </Td>
  </Tr>
);
