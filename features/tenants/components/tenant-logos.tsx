'use client';

import type { JSX } from 'react';
import { LogoCardsPanel } from '@/features/systems/components/logo-cards-panel';
import { OutdatedApiNotice } from '@/features/systems/components/outdated-api-notice';
import { useTenantLogos } from '../hooks/use-tenant-logos';
import type { TenantLogosProps } from '../types';

const OUTDATED_TENANT_LOGOS = 'Esta versión de tramitedoc-api aún no gestiona logos por entidad. Actualiza y reinicia la API para subirlos.';

// Logos tab of an entity: the single place for the logos its SGD signs with
export const TenantLogos = ({ tenant, logos }: TenantLogosProps): JSX.Element => {
  const l = useTenantLogos(tenant, logos);

  if (l.outdated) return <OutdatedApiNotice message={OUTDATED_TENANT_LOGOS} />;

  return (
    <LogoCardsPanel
      logos={l}
      ownerName={tenant.name}
      intro={
        <>
          <p className="font-medium text-foreground">El SGD de la entidad firma con estos logos.</p>
          <p>
            Si un tipo no tiene logo se usa el logo por defecto. Si una credencial del SGD tiene logos propios, reemplazan a estos: la pestaña SGD permite quitarlos. Sube una imagen <strong className="text-foreground">PNG</strong> (de preferencia con fondo transparente) de hasta <strong className="text-foreground">512 KB</strong> y 2000 px por lado.
          </p>
        </>
      }
    />
  );
};
