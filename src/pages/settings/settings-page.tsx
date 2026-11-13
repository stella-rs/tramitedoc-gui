import type { ReactNode } from "react";
import { PageHeader } from "@/components/page-header";
import { ThemeToggle } from "@/components/theme-toggle";
import { LogoSettings } from "@/components/settings/logo-settings";
import { ADMIN_ENABLED, IS_TAURI, config } from "@/config/env";
import { WS_URL } from "@/hooks/agent-websocket";

function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border bg-card p-5 space-y-4">
      <div className="space-y-1">
        <h2 className="text-sm font-bold">{title}</h2>
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-wrap justify-between gap-2 py-1.5 text-xs border-b last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <code className="font-mono break-all">{value || "—"}</code>
    </div>
  );
}

export function SettingsPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Ajustes" description="Preferencias de la consola y configuración de esta compilación." />
      <div className="space-y-4">
        <Section title="Tema" description="Claro, oscuro o el del sistema operativo.">
          <ThemeToggle />
        </Section>

        <Section title="Conexiones" description="Valores fijados al compilar (variables APP__*).">
          <div>
            <Row label="Destino" value={IS_TAURI ? "Escritorio (Tauri)" : "Web"} />
            <Row label="Agente local" value={WS_URL} />
            {!IS_TAURI && <Row label="Origen de la consola" value={window.location.origin} />}
            <Row label="API" value={config.apiUrl} />
            {ADMIN_ENABLED && <Row label="Zitadel (issuer)" value={config.zitadelIssuer} />}
            {ADMIN_ENABLED && <Row label="Zitadel (proyecto)" value={config.zitadelProjectId} />}
          </div>
        </Section>

        {IS_TAURI && (
          <Section
            title="Logos del sello"
            description="Se escriben en la carpeta de assets del agente de este equipo. Requiere PNG con fondo transparente."
          >
            <LogoSettings />
          </Section>
        )}
      </div>
    </div>
  );
}
