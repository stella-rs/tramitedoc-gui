'use client';

import { createContext } from 'react';
import type { AgentApi } from '../types';

// Filled by AgentProvider; read through useAgentWebSocket
export const AgentContext = createContext<AgentApi | null>(null);
