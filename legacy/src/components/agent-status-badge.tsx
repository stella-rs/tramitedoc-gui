import { cn } from "@/lib/utils";
import type { AgentInfo } from "@/hooks/agent-websocket";

interface AgentStatusBadgeProps {
  agentInfo: AgentInfo;
  /** On small screens show only the status dot. */
  compact?: boolean;
}

/** Local agent connection indicator: status dot plus version. */
export function AgentStatusBadge({ agentInfo, compact }: AgentStatusBadgeProps) {
  const isConnected = agentInfo.status === "connected";
  const isConnecting = agentInfo.status === "connecting";

  const label = isConnected
    ? `Agente conectado${agentInfo.version ? ` · v${agentInfo.version}` : ""}`
    : isConnecting
      ? "Conectando…"
      : "Agente desconectado";

  return (
    <div
      role="status"
      className="inline-flex min-w-0 items-center gap-1.5 rounded-full px-2 py-1 text-xs font-medium text-muted-foreground"
      title={label}
    >
      <span
        className={cn(
          "size-2 rounded-full shrink-0",
          isConnected ? "bg-success" : isConnecting ? "bg-warning animate-pulse" : "bg-destructive"
        )}
      />
      <span className={cn("truncate max-w-[220px]", compact && "max-sm:sr-only")}>{label}</span>
    </div>
  );
}
