'use client';

import type { JSX } from 'react';
import { useLogos } from '../hooks/use-logos';
import { LogoCard } from './logo-card';

// The agent's stamp logos (local assets folder): desktop app only
export const LogoSettings = (): JSX.Element => {
  const { firma, vistoBueno, change, reset, reject } = useLogos();

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <LogoCard kind="firma" title="Logo de firma" description="Aparece en el sello de firma digital normal." state={firma} onChange={(kind, given): void => void change(kind, given)} onReject={reject} onReset={(kind): void => void reset(kind)} />
      <LogoCard kind="visto_bueno" title="Logo de Visto Bueno" description="Aparece en el sello de Visto Bueno." state={vistoBueno} onChange={(kind, given): void => void change(kind, given)} onReject={reject} onReset={(kind): void => void reset(kind)} />
    </div>
  );
};
