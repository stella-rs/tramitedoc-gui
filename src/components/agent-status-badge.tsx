import { cn } from "@/lib/utils";
import type { AgentInfo } from "@/hooks/agent-websocket";

interface AgentStatusBadgeProps {
  agentInfo: AgentInfo;
}

/** Indicador de conexión con el agente local — verde/rojo típico + versión. */
export function AgentStatusBadge({ agentInfo }: AgentStatusBadgeProps) {
  const isConnected = agentInfo.status === "connected";
  const isConnecting = agentInfo.status === "connecting";

  const label = isConnected
    ? `Agente conectado${agentInfo.version ? ` · v${agentInfo.version}` : ""}`
    : isConnecting
      ? "Conectando…"
      : "Agente desconectado";

  return (
    <div
      className="flex items-center gap-2 rounded-full border bg-muted/40 px-3 py-1.5 text-xs font-medium shrink-0"
      title={label}
    >
      <span
        className={cn(
          "size-2 rounded-full shrink-0",
          isConnected ? "bg-green-500" : isConnecting ? "bg-amber-400 animate-pulse" : "bg-red-500"
        )}
      />
      <span className="truncate max-w-[220px]">{label}</span>
    </div>
  );
}
