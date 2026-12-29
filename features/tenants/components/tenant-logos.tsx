'use client';

import { Loader2 } from 'lucide-react';
import type { JSX } from 'react';
import { ApiErrorAlert } from '@/components/layout/api-error-alert';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { FileDropZone } from '@/components/ui/file-drop-zone';
import { Checkbox } from '@/components/ui/form';
import { LogoActions, LogoDetails, LogoPicture } from '@/features/systems/components/logo-parts';
import { OutdatedApiNotice } from '@/features/systems/components/outdated-api-notice';
import { useTenantLogos } from '../hooks/use-tenant-logos';
import type { TenantLogosProps } from '../types';
import { StampPreviews } from './stamp-previews';

const OUTDATED_TENANT_LOGOS = 'Esta versión de tramitedoc-api aún no gestiona logos por entidad. Actualiza y reinicia la API para subirlos.';

// Logos tab of an entity: the institution's one logo, its option for the firma stamp and every stamp made from it
export const TenantLogos = ({ tenant, logos, onTenantChanged }: TenantLogosProps): JSX.Element => {
  const l = useTenantLogos(tenant, logos, onTenantChanged);

  if (l.outdated) return <OutdatedApiNotice message={OUTDATED_TENANT_LOGOS} />;
  if (l.loading && !l.loaded)
    return (
      <div className="flex justify-center py-12">
        <Loader2 size={18} className="animate-spin text-brand" />
      </div>
    );

  const { card } = l;
  const disabled = !!l.locked || !l.loaded;
  return (
    <div className="space-y-6">
      <ApiErrorAlert error={l.error} />
      {l.locked && <p className="rounded-lg border border-warning/20 bg-warning/10 p-3 text-sm text-warning">{l.locked}</p>}

      <FileDropZone extensions={['png']} label="Suelta el PNG del logo" disabled={disabled || card.busy} onFiles={([file]): void => l.upload(file)} onReject={l.reject} className="grid gap-5 rounded-xl border bg-background p-5 sm:grid-cols-[16rem_1fr]">
        <LogoPicture card={card} size="card" />
        <div className="flex min-w-0 flex-col items-start gap-3">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold">Logo de la institución</h3>
            <p className="text-xs leading-5 text-muted-foreground">Se usa en todos los sellos, cada uno con su tamaño y posición. PNG, de preferencia con fondo transparente, de hasta 512 KB y 2000 px por lado.</p>
          </div>
          <LogoDetails card={card} />
          <LogoActions card={card} disabled={disabled} size="list" onUpload={(): void => l.upload()} onDelete={(): void => l.setDeleting(true)} />
          {l.mixed && (
            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-warning/20 bg-warning/10 p-3 text-xs text-warning">
              <span>Hoy los sellos no usan todos este logo.</span>
              <Button variant="outline" size="sm" disabled={disabled || card.busy || card.image?.status !== 'ready'} onClick={l.useForAll}>
                Usarlo en todos
              </Button>
            </div>
          )}
          <div className="w-full border-t pt-3">
            <Checkbox
              label="Agregar «| Firma Digital» al sello de firma"
              description={l.label.value === undefined ? 'Actualiza y reinicia tramitedoc-api para usar esta opción.' : 'Va a la derecha del logo; el sello ocupa más ancho. Los agentes sin actualizar firman solo con el logo.'}
              checked={!!l.label.value}
              disabled={l.label.value === undefined || l.label.busy}
              onChange={(e): void => l.label.set(e.target.checked)}
            />
            {l.label.error && (
              <p role="alert" className="mt-1.5 text-xs text-destructive">
                {l.label.error}
              </p>
            )}
          </div>
        </div>
      </FileDropZone>

      {card.logo && card.image?.status === 'ready' && <StampPreviews logo={{ src: card.image.src, size: { w: card.logo.width, h: card.logo.height } }} label={!!l.label.value} />}

      <ConfirmDialog
        open={l.deleting}
        onOpenChange={l.setDeleting}
        title="Eliminar logo"
        destructive
        confirmLabel="Eliminar"
        description={<p>Los sellos de «{tenant.name}» usarán el logo por defecto. Puedes subir otro cuando quieras.</p>}
        onConfirm={l.confirmDelete}
      />
    </div>
  );
};
