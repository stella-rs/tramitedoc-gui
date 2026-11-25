import type { JSX, ReactNode } from 'react';
import { AgentGate } from '@/features/agent/components/agent-gate';

interface AgentLayoutProps {
  children: ReactNode;
}

// Local agent pages (sign, validate): desktop only; the web build redirects them to /
const AgentLayout = ({ children }: AgentLayoutProps): JSX.Element => <AgentGate>{children}</AgentGate>;

export default AgentLayout;
