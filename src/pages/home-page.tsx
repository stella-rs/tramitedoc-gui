import type { ReactNode } from "react";
import { Link } from "react-router";
import { Activity, ClipboardList, KeyRound, Loader2, Server, Stamp, type LucideIcon } from "lucide-react";
import { useApi } from "@/api/api-context";
import { ApiErrorAlert, errorMessage } from "@/components/api-error-alert";
import { AgentStatusBadge } from "@/components/agent-status-badge";
import { PageHeader } from "@/components/page-header";
import { config } from "@/config/env";
import { useAgentWebSocket } from "@/hooks/agent-websocket";
import { useApiQuery } from "@/hooks/use-api-query";
import { formatDateTime } from "@/lib/format";
import { keyStatus } from "./systems/key-status";

function StatCard({ icon: Icon, title, to, children }: { icon: LucideIcon; title: string; to?: string; children: ReactNode }) {
  const body = (
    <div className="flex h-full flex-col gap-3 rounded-xl border bg-card p-5 transition-all hover:border-primary/50">
      <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
        <div className="rounded-lg bg-primary/10 p-2 text-primary">
          <Icon size={16} />
        </div>
        {title}
      </div>
      <div className="space-y-1">{children}</div>
    </div>
  );
  return to ? <Link to={to}>{body}</Link> : body;
}

const Big = ({ children }: { children: ReactNode }) => <p className="text-2xl font-bold">{children}</p>;
const Small = ({ children }: { children: ReactNode }) => <p className="text-xs text-muted-foreground">{children}</p>;
const Spinner = () => <Loader2 size={18} className="animate-spin text-primary" />;

export function HomePage() {
  const api = useApi();
  const { agentInfo } = useAgentWebSocket();
  const health = useApiQuery(() => api.health.get(), []);
  const keys = useApiQuery(() => api.keys.list(), []);
  const profiles = useApiQuery(() => api.profiles.list(), []);
  const audit = useApiQuery(() => api.audit.list(100, 0), []);

  const keyList = keys.data?.keys ?? [];
  const activeKeys = keyList.filter((k) => keyStatus(k) === "active").length;
  const profileList = profiles.data?.profiles ?? [];
  const recent = audit.data?.audit ?? [];
  const failures = recent.filter((e) => !e.success).length;

  return (
    <div>
      <PageHeader title="Inicio" description="Estado de la plataforma Tramitedoc: API de firma, agente local y uso reciente." />
      <ApiErrorAlert error={keys.error ?? audit.error} className="mb-4" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={Server} title="API (tramitedoc-api)">
          {health.loading ? (
            <Spinner />
          ) : health.data ? (
            <>
              <Big>
                <span className="text-green-600">{health.data.status}</span>
              </Big>
              <Small>
                {health.data.service} v{health.data.version}
              </Small>
            </>
          ) : (
            <>
              <Big>
                <span className="text-red-600">sin conexión</span>
              </Big>
              <Small>{errorMessage(health.error)}</Small>
            </>
          )}
          <Small>
            <code>{config.apiUrl}</code>
          </Small>
        </StatCard>

        <StatCard icon={Activity} title="Agente local" to="/firmar">
          <AgentStatusBadge agentInfo={agentInfo} />
          <Small>
            {agentInfo.status === "connected"
              ? `Plataforma: ${agentInfo.platform ?? "—"}`
              : "Necesario solo para las pruebas de Firmar / Validar en este equipo."}
          </Small>
        </StatCard>

        <StatCard icon={KeyRound} title="Sistemas" to="/sistemas">
          {keys.loading ? <Spinner /> : <Big>{keys.data ? activeKeys : "—"}</Big>}
          <Small>activos de {keys.data?.total ?? 0} registrados</Small>
        </StatCard>

        <StatCard icon={Stamp} title="Perfiles de firma" to="/perfiles">
          {profiles.loading ? <Spinner /> : <Big>{profiles.data?.total ?? "—"}</Big>}
          <Small>
            {profiles.error
              ? `No disponible: ${errorMessage(profiles.error)}`
              : `${profileList.filter((p) => !p.key_id).length} globales`}
          </Small>
        </StatCard>

        <StatCard icon={ClipboardList} title="Firmas recientes" to="/auditoria">
          {audit.loading ? <Spinner /> : <Big>{audit.data ? recent.length : "—"}</Big>}
          <Small>
            últimos registros · {failures} con error
            {recent[0] && ` · última ${formatDateTime(recent[0].ts)}`}
          </Small>
        </StatCard>
      </div>
    </div>
  );
}
