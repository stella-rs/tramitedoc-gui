'use client';

import { use } from 'react';
import { AgentContext } from '../lib/agent-context';
import type { AgentApi } from '../types';

// The agent connection when this build has one (desktop), or null on the admin-only web console
export const useOptionalAgent = (): AgentApi | null => use(AgentContext);
