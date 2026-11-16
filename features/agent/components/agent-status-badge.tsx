import type { JSX } from 'react';
import { cn } from '@/lib/utils';
import type { AgentStatusBadgeProps } from '../types';

// Local agent connection: status dot plus version
export const AgentStatusBadge = ({ agentInfo, compact }: AgentStatusBadgeProps): JSX.Element => {
  const isConnected = agentInfo.status === 'connected';
  const isConnecting = agentInfo.status === 'connecting';
  const label = isConnected ? `Agente conectado${agentInfo.version ? ` · v${agentInfo.version}` : ''}` : isConnecting ? 'Conectando…' : 'Agente desconectado';

  return (
    <div role="status" className="inline-flex min-w-0 items-center gap-1.5 rounded-full px-2 py-1 text-xs font-medium text-muted-foreground" title={label}>
      <span className={cn('size-2 shrink-0 rounded-full', isConnected ? 'bg-success' : isConnecting ? 'animate-pulse bg-warning' : 'bg-destructive')} />
      <span className={cn('max-w-[220px] truncate', compact && 'max-sm:sr-only')}>{label}</span>
    </div>
  );
};
