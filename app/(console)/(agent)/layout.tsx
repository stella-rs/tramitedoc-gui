import type { JSX, ReactNode } from 'react';
import { AgentGate } from '@/features/agent/components/agent-gate';

interface AgentLayoutProps {
  children: ReactNode;
}

// Firmar / Validar (local agent, plus the server test options): every build
const AgentLayout = ({ children }: AgentLayoutProps): JSX.Element => <AgentGate>{children}</AgentGate>;

export default AgentLayout;
