'use client';

import { AlertCircle } from 'lucide-react';
import type { JSX } from 'react';
import { useOrigin } from '@/hooks/use-origin';
import { IS_TAURI } from '@/lib/env';
import { WS_URL } from '../lib/constants';

// "Agent disconnected" state, with the allowed_origins hint for browsers
export const AgentDisconnected = (): JSX.Element => {
  const origin = useOrigin();
  return (
    <div className="flex h-full flex-col items-center justify-center space-y-4 py-10 text-center">
      <div className="rounded-full bg-destructive/10 p-4 text-destructive">
        <AlertCircle size={48} />
      </div>
      <div className="max-w-md space-y-2">
        <h3 className="text-lg font-bold">Agente Desconectado</h3>
        <p className="text-sm text-muted-foreground">
          No se pudo conectar con el agente de firma en <code className="font-mono">{WS_URL}</code>. Asegúrate de haberlo instalado e iniciado en este equipo.
        </p>
        {!IS_TAURI && (
          <p className="rounded-md border bg-muted/40 p-3 text-left text-xs text-muted-foreground">
            Si el agente ya está corriendo, es probable que rechace este origen: agrega <code className="font-mono text-foreground">{origin || 'el origen de esta consola'}</code> a <code className="font-mono text-foreground">allowed_origins</code> en la configuración del agente y reinícialo (el navegador no muestra el HTTP 403 del agente, solo el fallo de conexión).
          </p>
        )}
      </div>
    </div>
  );
};
