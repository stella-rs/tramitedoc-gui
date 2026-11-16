import { createContext, useContext, type ReactNode } from "react";
import { useAgentConnection } from "./use-agent-connection";

type AgentApi = ReturnType<typeof useAgentConnection>;

const AgentContext = createContext<AgentApi | null>(null);

/** Single WebSocket connection to the local agent, shared by the whole app. */
export function AgentProvider({ children }: { children: ReactNode }) {
  const agent = useAgentConnection();
  return <AgentContext.Provider value={agent}>{children}</AgentContext.Provider>;
}

export function useAgentWebSocket(): AgentApi {
  const ctx = useContext(AgentContext);
  if (!ctx) throw new Error("useAgentWebSocket debe usarse dentro de <AgentProvider>");
  return ctx;
}
