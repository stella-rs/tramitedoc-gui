'use client';

import type { JSX } from 'react';
import { AgentProvider } from '@/features/agent/components/agent-provider';
import { AuthProvider } from '@/features/auth/components/auth-provider';
import { AGENT_ENABLED } from '@/lib/env';
import { ThemeProvider } from './theme';
import type { AppProvidersProps } from './types';

// App-wide client providers: theme, Zitadel session (and the API token) and, on desktop, the local agent connection
export const AppProviders = ({ children }: AppProvidersProps): JSX.Element => (
  <ThemeProvider>
    <AuthProvider>{AGENT_ENABLED ? <AgentProvider>{children}</AgentProvider> : children}</AuthProvider>
  </ThemeProvider>
);
