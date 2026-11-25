'use client';

import { Info, Loader2 } from 'lucide-react';
import type { JSX } from 'react';
import { ApiErrorAlert } from '@/components/layout/api-error-alert';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import type { LogoCardsPanelProps } from '../types';
import { SystemLogoCard } from './system-logo-card';

// Intro, one card per logo kind and the delete confirmation; shared by the system and entity Logos tabs
export const LogoCardsPanel = ({ logos: l, intro, ownerName }: LogoCardsPanelProps): JSX.Element => (
  <div className="space-y-4">
    <div className="flex items-start gap-3 rounded-lg border bg-surface p-3 text-xs text-muted-foreground">
      <Info size={15} className="mt-0.5 shrink-0 text-brand" />
      <div className="space-y-1">{intro}</div>
    </div>
    <ApiErrorAlert error={l.error} />
    {l.locked && <p className="rounded-lg border border-warning/20 bg-warning/10 p-3 text-sm text-warning">{l.locked}</p>}

    {l.loading && !l.loaded ? (
      <div className="flex justify-center py-12">
        <Loader2 size={18} className="animate-spin text-brand" />
      </div>
    ) : (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {l.cards.map((card) => (
          <SystemLogoCard key={card.kind} card={card} disabled={!!l.locked || !l.loaded} onUpload={(given): void => l.upload(card.kind, given)} onReject={(m): void => l.reject(card.kind, m)} onDelete={(): void => l.askDelete(card.kind)} />
        ))}
      </div>
    )}

    <ConfirmDialog
      open={!!l.deleting}
      onOpenChange={(o): void => (!o ? l.cancelDelete() : undefined)}
      title="Eliminar logo"
      destructive
      confirmLabel="Eliminar"
      description={
        <p>
          El sello «{l.deleting?.label}» de «{ownerName}» dejará de usar este logo{l.deleting?.fallback === 'inherited' ? ' y volverá a usar el de la entidad' : ' y usará el logo por defecto'}. Puedes subir otro cuando quieras.
        </p>
      }
      onConfirm={l.confirmDelete}
    />
  </div>
);
