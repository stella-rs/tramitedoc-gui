'use client';

import { use } from 'react';
import { AgentContext } from '../lib/agent-context';
import type { AgentApi } from '../types';

// The shared agent connection (status, certificates, sign, validate, stage); must be used inside AgentProvider
export const useAgentWebSocket = (): AgentApi => {
  const context = use(AgentContext);
  if (!context) throw new Error('useAgentWebSocket must be used within an AgentProvider');
  return context;
};
