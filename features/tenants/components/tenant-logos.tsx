'use client';

import type { JSX } from 'react';
import { LogoCardsPanel } from '@/features/systems/components/logo-cards-panel';
import { OutdatedApiNotice } from '@/features/systems/components/outdated-api-notice';
import { useTenantLogos } from '../hooks/use-tenant-logos';
import type { TenantLogosProps } from '../types';

const OUTDATED_TENANT_LOGOS = 'Esta versión de tramitedoc-api aún no gestiona logos por entidad. Actualiza y reinicia la API para subirlos.';

// Logos tab of an entity: the default logos of its systems
export const TenantLogos = ({ tenant, logos }: TenantLogosProps): JSX.Element => {
  const l = useTenantLogos(tenant, logos);

  if (l.outdated) return <OutdatedApiNotice message={OUTDATED_TENANT_LOGOS} />;

  return (
    <LogoCardsPanel
      logos={l}
      ownerName={tenant.name}
      intro={
        <>
          <p className="font-medium text-foreground">Los sistemas de la entidad usan estos logos salvo que suban uno propio.</p>
          <p>
            Al firmar se usa el logo del sistema; si no tiene, el de la entidad; si tampoco hay, el logo por defecto. Sube una imagen <strong className="text-foreground">PNG</strong> (de preferencia con fondo transparente) de hasta <strong className="text-foreground">512 KB</strong> y 2000 px por lado.
          </p>
        </>
      }
    />
  );
};
