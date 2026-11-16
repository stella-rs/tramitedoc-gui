'use client';

import type { JSX } from 'react';
import { PageHeader } from '@/components/layout/page-header';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { IS_TAURI } from '@/lib/env';
import { useConnectionRows } from '../hooks/use-connection-rows';
import { LogoSettings } from './logo-settings';
import { SettingsRow } from './settings-row';
import { SettingsSection } from './settings-section';

// Theme, build-time connections and (desktop) the agent's stamp logos
export const SettingsPage = (): JSX.Element => {
  const rows = useConnectionRows();

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Ajustes" description="Preferencias de la consola y configuración de esta compilación." />
      <div className="space-y-4">
        <SettingsSection title="Tema" description="Claro, oscuro o el del sistema operativo.">
          <ThemeToggle />
        </SettingsSection>

        <SettingsSection title="Conexiones" description="Valores fijados al compilar (variables APP__*).">
          <div>
            {rows.map((row) => (
              <SettingsRow key={row.label} label={row.label} value={row.value} />
            ))}
          </div>
        </SettingsSection>

        {IS_TAURI && (
          <SettingsSection title="Logos del sello" description="Se escriben en la carpeta de assets del agente de este equipo. Requiere PNG con fondo transparente.">
            <LogoSettings />
          </SettingsSection>
        )}
      </div>
    </div>
  );
};
