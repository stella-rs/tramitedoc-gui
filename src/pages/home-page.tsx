import type { ReactNode } from "react";
import { Link } from "react-router";
import { Activity, ClipboardList, KeyRound, Loader2, Server, Stamp, type LucideIcon } from "lucide-react";
import { useApi } from "@/api/api-context";
import { ApiErrorAlert, errorMessage } from "@/components/api-error-alert";
import { AgentStatusBadge } from "@/components/agent-status-badge";
import { Button } from "@/components/ui/button";
import { config } from "@/config/env";
import { useAgentWebSocket } from "@/hooks/agent-websocket";
import { useApiQuery } from "@/hooks/use-api-query";
import { formatDateTime } from "@/lib/format";
import { keyStatus } from "./systems/key-status";

function StatCard({ icon: Icon, title, to, children }: { icon: LucideIcon; title: string; to?: string; children: ReactNode }) {
  const body = (
    <div className="group flex h-full flex-col gap-4 rounded-xl border bg-background p-5 transition-colors hover:border-brand">
      <div className="flex items-center gap-3 text-sm text-muted-foreground transition-colors group-hover:text-brand">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-brand-soft text-brand">
          <Icon aria-hidden="true" size={20} />
        </span>
        {title}
      </div>
      <div className="space-y-1.5">{children}</div>
    </div>
  );
  return to ? (
    <Link to={to} className="rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
      {body}
    </Link>
  ) : (
    body
  );
}

const Big = ({ children }: { children: ReactNode }) => <p className="text-3xl leading-none font-semibold tracking-tight tabular-nums">{children}</p>;
const Small = ({ children }: { children: ReactNode }) => <p className="text-xs leading-5 text-muted-foreground">{children}</p>;
const Spinner = () => <Loader2 size={18} className="animate-spin text-brand" />;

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
    <div className="mx-auto w-full max-w-6xl space-y-8">
      <section aria-labelledby="home-title" className="relative overflow-hidden rounded-2xl border bg-surface p-6 md:p-10">
        <span aria-hidden="true" className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-brand-soft blur-3xl" />
        <img src="/logo.png" alt="" aria-hidden="true" className="pointer-events-none absolute top-1/2 right-6 hidden size-48 -translate-y-1/2 object-contain md:block lg:right-12 lg:size-56" />
        <p className="inline-flex items-center rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-medium text-brand">Inicio</p>
        <h1 id="home-title" className="mt-5 max-w-2xl text-3xl leading-tight font-bold tracking-tight text-balance md:text-[2.5rem] md:leading-[1.15]">
          Consola de{" "}
          <span className="bg-linear-to-r from-brand to-brand-vivid bg-clip-text text-transparent">Tramitedoc.</span>
        </h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground">
          Estado de la plataforma de firma digital: API, agente local, sistemas conectados y uso reciente.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg" className="rounded-full font-semibold">
            <Link to="/system">Administrar sistemas</Link>
          </Button>
          <Button asChild size="lg" variant="secondary" className="rounded-full font-semibold">
            <Link to="/profile">Perfiles de firma</Link>
          </Button>
        </div>
      </section>

      <ApiErrorAlert error={keys.error ?? audit.error} />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={Server} title="API (tramitedoc-api)">
          {health.loading ? (
            <Spinner />
          ) : health.data ? (
            <>
              <Big>
                <span className="text-success">{health.data.status}</span>
              </Big>
              <Small>
                {health.data.service} v{health.data.version}
              </Small>
            </>
          ) : (
            <>
              <Big>
                <span className="text-destructive">sin conexión</span>
              </Big>
              <Small>{errorMessage(health.error)}</Small>
            </>
          )}
          <Small>
            <code>{config.apiUrl}</code>
          </Small>
        </StatCard>

        <StatCard icon={Activity} title="Agente local" to="/sign">
          <AgentStatusBadge agentInfo={agentInfo} />
          <Small>
            {agentInfo.status === "connected"
              ? `Plataforma: ${agentInfo.platform ?? "—"}`
              : "Necesario solo para las pruebas de Firmar / Validar en este equipo."}
          </Small>
        </StatCard>

        <StatCard icon={KeyRound} title="Sistemas" to="/system">
          {keys.loading ? <Spinner /> : <Big>{keys.data ? activeKeys : "—"}</Big>}
          <Small>activos de {keys.data?.total ?? 0} registrados</Small>
        </StatCard>

        <StatCard icon={Stamp} title="Perfiles de firma" to="/profile">
          {profiles.loading ? <Spinner /> : <Big>{profiles.data?.total ?? "—"}</Big>}
          <Small>
            {profiles.error
              ? `No disponible: ${errorMessage(profiles.error)}`
              : `${profileList.filter((p) => !p.key_id).length} globales`}
          </Small>
        </StatCard>

        <StatCard icon={ClipboardList} title="Firmas recientes" to="/audit">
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
