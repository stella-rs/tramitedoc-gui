'use client';

import { useOrigin } from '@/hooks/use-origin';
import { WS_URL } from '@/features/agent/lib/constants';
import { ADMIN_ENABLED, AGENT_ENABLED, IS_TAURI, config } from '@/lib/env';
import type { ConnectionRow } from '../types';

// Build-time connections of this console (APP__* variables): the agent only on desktop, the browser origin (for CORS) on the web
export const useConnectionRows = (): ConnectionRow[] => {
  const origin = useOrigin();

  return [
    { label: 'Destino', value: IS_TAURI ? 'Escritorio (Tauri)' : 'Web' },
    ...(AGENT_ENABLED ? [{ label: 'Agente local', value: WS_URL }] : []),
    ...(!IS_TAURI ? [{ label: 'Origen de la consola', value: origin }] : []),
    { label: 'API', value: config.apiUrl },
    ...(ADMIN_ENABLED
      ? [
          { label: 'Zitadel (issuer)', value: config.zitadelIssuer },
          { label: 'Zitadel (proyecto)', value: config.zitadelProjectId },
        ]
      : []),
  ];
};
