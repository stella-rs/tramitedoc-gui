'use client';

import type { JSX } from 'react';
import { useAgentWebSocket } from '../hooks/use-agent-websocket';
import { AgentStatusBadge } from './agent-status-badge';

// Header badge of the local agent; rendered only in builds that bundle the agent (inside AgentProvider)
export const AgentHeaderStatus = (): JSX.Element => {
  const { agentInfo } = useAgentWebSocket();
  return <AgentStatusBadge agentInfo={agentInfo} compact />;
};
