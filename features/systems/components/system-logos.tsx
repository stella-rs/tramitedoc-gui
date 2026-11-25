'use client';

import type { JSX } from 'react';
import { useSystemLogos } from '../hooks/use-system-logos';
import { OUTDATED_LOGOS_MESSAGE } from '../lib/slug';
import type { SystemLogosProps } from '../types';
import { LogoCardsPanel } from './logo-cards-panel';
import { OutdatedApiNotice } from './outdated-api-notice';

// Logos tab: the PNG the API stamps for each stamp design of this system (its own, else its entity's)
export const SystemLogos = ({ apiKey, logos }: SystemLogosProps): JSX.Element => {
  const l = useSystemLogos(apiKey, logos);

  if (l.outdated) return <OutdatedApiNotice message={OUTDATED_LOGOS_MESSAGE} />;

  return (
    <LogoCardsPanel
      logos={l}
      ownerName={apiKey.name}
      intro={
        <>
          <p>
            Cada tipo de sello usa su propio logo al firmar como este sistema. Sube una imagen <strong className="text-foreground">PNG</strong> (de preferencia con fondo transparente) de hasta <strong className="text-foreground">512 KB</strong> y 2000 px por lado. Las pruebas de firma muestran el resultado con estos logos.
          </p>
          {apiKey.tenant_id && <p>Si el sistema no tiene un logo propio, se usa el de su entidad («Heredado de la entidad»); si tampoco hay, el logo por defecto.</p>}
        </>
      }
    />
  );
};
