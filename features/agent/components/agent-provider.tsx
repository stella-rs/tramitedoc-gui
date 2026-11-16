'use client';

import type { JSX } from 'react';
import { useAgentConnection } from '../hooks/use-agent-connection';
import { AgentContext } from '../lib/agent-context';
import type { AgentProviderProps } from '../types';

// Single WebSocket connection to the local agent, shared by the whole app
export const AgentProvider = ({ children }: AgentProviderProps): JSX.Element => {
  const agent = useAgentConnection();
  return <AgentContext.Provider value={agent}>{children}</AgentContext.Provider>;
};
