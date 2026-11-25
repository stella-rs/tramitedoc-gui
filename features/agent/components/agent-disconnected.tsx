'use client';

import { AlertCircle } from 'lucide-react';
import type { JSX } from 'react';
import { IS_TAURI } from '@/lib/env';
import { WS_URL } from '../lib/constants';
import { AgentInstallHelp } from './agent-install-help';

// "Agent disconnected" state, with how to install it for this console's origin
export const AgentDisconnected = (): JSX.Element => (
  <div className="flex h-full flex-col items-center justify-center space-y-4 py-10 text-center">
    <div className="rounded-full bg-destructive/10 p-4 text-destructive">
      <AlertCircle size={48} />
    </div>
    <div className="max-w-lg space-y-2">
      <h3 className="text-lg font-bold">Agente Desconectado</h3>
      <p className="text-sm text-muted-foreground">
        No se pudo conectar con el agente de firma en <code className="font-mono">{WS_URL}</code>. Asegúrate de haberlo instalado e iniciado en este equipo.
      </p>
      {/* Desktop bundles the agent; the browser needs it installed with this console in ORIGINS */}
      {!IS_TAURI && <AgentInstallHelp />}
    </div>
  </div>
);
