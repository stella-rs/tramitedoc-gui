'use client';

import { Info, Loader2 } from 'lucide-react';
import type { JSX } from 'react';
import { ApiErrorAlert } from '@/components/layout/api-error-alert';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { useSystemLogos } from '../hooks/use-system-logos';
import { OUTDATED_LOGOS_MESSAGE } from '../lib/slug';
import type { SystemLogosProps } from '../types';
import { OutdatedApiNotice } from './outdated-api-notice';
import { SystemLogoCard } from './system-logo-card';

// Logos tab: the PNG the API stamps for each stamp design of this system
export const SystemLogos = ({ apiKey, logos }: SystemLogosProps): JSX.Element => {
  const l = useSystemLogos(apiKey, logos);

  if (l.outdated) return <OutdatedApiNotice message={OUTDATED_LOGOS_MESSAGE} />;

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3 rounded-lg border bg-surface p-3 text-xs text-muted-foreground">
        <Info size={15} className="mt-0.5 shrink-0 text-brand" />
        <p>
          Cada tipo de sello usa su propio logo al firmar como este sistema. Sube una imagen <strong className="text-foreground">PNG</strong> (de preferencia con fondo transparente) de hasta <strong className="text-foreground">512 KB</strong> y 2000 px por lado. Las pruebas de firma muestran el resultado con estos logos.
        </p>
      </div>
      <ApiErrorAlert error={l.error} />
      {l.revoked && <p className="rounded-lg border border-warning/20 bg-warning/10 p-3 text-sm text-warning">Este sistema está revocado: sus logos no se pueden cambiar.</p>}

      {l.loading && !l.loaded ? (
        <div className="flex justify-center py-12">
          <Loader2 size={18} className="animate-spin text-brand" />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {l.cards.map((card) => (
            <SystemLogoCard key={card.kind} card={card} disabled={l.revoked || !l.loaded} onUpload={(given): void => l.upload(card.kind, given)} onReject={(m): void => l.reject(card.kind, m)} onDelete={(): void => l.askDelete(card.kind)} />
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
            El sello «{l.deleting?.label}» de «{apiKey.name}» dejará de usar este logo. Puedes subir otro cuando quieras.
          </p>
        }
        onConfirm={l.confirmDelete}
      />
    </div>
  );
};
