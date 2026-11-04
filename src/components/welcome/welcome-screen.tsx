import { FileCheck, CheckSquare, FileSearch, Settings, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { AgentStatusBadge } from "@/components/agent-status-badge";
import { useAgentWebSocket } from "@/hooks/agent-websocket";

export type AppView = "firma" | "visto_bueno" | "validar";

interface WelcomeScreenProps {
  onSelect: (view: AppView) => void;
  onOpenSettings: () => void;
}

interface OptionCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  onClick: () => void;
}

function OptionCard({ icon: Icon, title, description, onClick }: OptionCardProps) {
  return (
    <button
      onClick={onClick}
      className="group flex flex-col items-start gap-4 rounded-xl border bg-card p-6 text-left transition-all hover:border-primary/50 hover:shadow-md cursor-pointer"
    >
      <div className="rounded-lg bg-primary/10 p-3 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
        <Icon size={28} />
      </div>
      <div className="space-y-1">
        <h3 className="text-base font-bold">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </button>
  );
}

export function WelcomeScreen({ onSelect, onOpenSettings }: WelcomeScreenProps) {
  const { agentInfo } = useAgentWebSocket();

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-background">
      <div className="flex items-center justify-between p-4">
        <AgentStatusBadge agentInfo={agentInfo} />
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="size-8 shrink-0" onClick={onOpenSettings} title="Configuración de logos">
            <Settings size={16} />
          </Button>
          <ThemeToggle />
        </div>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-10 px-6">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold">Firma GRA</h1>
          <p className="text-sm text-muted-foreground">¿Qué quieres hacer?</p>
        </div>

        <div className="grid w-full max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3">
          <OptionCard
            icon={FileCheck}
            title="Firma Digital"
            description="Firma un documento PDF con tu certificado digital."
            onClick={() => onSelect("firma")}
          />
          <OptionCard
            icon={CheckSquare}
            title="Visto Bueno"
            description="Da tu visto bueno a un documento sin firmarlo formalmente."
            onClick={() => onSelect("visto_bueno")}
          />
          <OptionCard
            icon={FileSearch}
            title="Validar Firmas"
            description="Revisa las firmas digitales de un documento y su validez."
            onClick={() => onSelect("validar")}
          />
        </div>
      </div>
    </div>
  );
}
