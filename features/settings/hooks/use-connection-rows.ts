'use client';

import { useSyncExternalStore } from 'react';
import { WS_URL } from '@/features/agent/lib/constants';
import { ADMIN_ENABLED, IS_TAURI, config } from '@/lib/env';
import type { ConnectionRow } from '../types';

const noSubscribe = (): (() => void) => (): void => {};

// Build-time connections of this console (APP__* variables), plus the browser origin on the web
export const useConnectionRows = (): ConnectionRow[] => {
  // The origin exists only in the browser: empty while prerendering
  const origin = useSyncExternalStore(
    noSubscribe,
    (): string => window.location.origin,
    (): string => '',
  );

  return [
    { label: 'Destino', value: IS_TAURI ? 'Escritorio (Tauri)' : 'Web' },
    { label: 'Agente local', value: WS_URL },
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
