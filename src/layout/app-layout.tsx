import { useState, type ReactNode } from "react";
import { Outlet } from "react-router";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { AgentStatusBadge } from "@/components/agent-status-badge";
import { useAgentWebSocket } from "@/hooks/agent-websocket";
import { cn } from "@/lib/utils";
import { Sidebar } from "./sidebar";

interface AppLayoutProps {
  /** Contenido al pie del sidebar (p. ej. el usuario autenticado). */
  sidebarFooter?: ReactNode;
}

export function AppLayout({ sidebarFooter }: AppLayoutProps) {
  const { agentInfo } = useAgentWebSocket();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background">
      <div className="hidden md:flex">
        <Sidebar footer={sidebarFooter} />
      </div>

      <div
        className={cn("fixed inset-0 z-40 bg-black/40 md:hidden", mobileOpen ? "block" : "hidden")}
        onClick={() => setMobileOpen(false)}
      />
      <div className={cn("fixed inset-y-0 left-0 z-50 flex bg-background md:hidden", mobileOpen ? "flex" : "hidden")}>
        <Sidebar footer={sidebarFooter} onNavigate={() => setMobileOpen(false)} />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-3 border-b px-4 py-3">
          <Button variant="ghost" size="icon" className="size-8 md:hidden" onClick={() => setMobileOpen(true)} title="Menú">
            <Menu size={16} />
          </Button>
          <div className="flex-1" />
          <AgentStatusBadge agentInfo={agentInfo} />
          <ThemeToggle />
        </header>
        <main className="flex-1 min-h-0 overflow-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
