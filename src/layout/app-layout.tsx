import { useState, type ReactNode } from "react";
import { Outlet, useLocation } from "react-router";
import { ChevronRight, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { AgentStatusBadge } from "@/components/agent-status-badge";
import { ADMIN_ENABLED } from "@/config/env";
import { useAgentWebSocket } from "@/hooks/agent-websocket";
import { cn } from "@/lib/utils";
import { currentNavLabel } from "./nav-items";
import { Sidebar } from "./sidebar";

interface AppLayoutProps {
  /** Contenido al pie del sidebar (p. ej. el usuario autenticado). */
  sidebarFooter?: ReactNode;
}

function Breadcrumb() {
  const { pathname } = useLocation();
  return (
    <nav aria-label="Ruta" className="min-w-0 flex-1">
      <ol className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <li className="hidden sm:block">Consola</li>
        <li aria-current="page" className="flex min-w-0 items-center gap-1.5 font-medium text-foreground">
          <ChevronRight aria-hidden="true" className="hidden size-3.5 shrink-0 sm:block" />
          <span className="truncate">{currentNavLabel(pathname, ADMIN_ENABLED)}</span>
        </li>
      </ol>
    </nav>
  );
}

export function AppLayout({ sidebarFooter }: AppLayoutProps) {
  const { agentInfo } = useAgentWebSocket();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-sidebar">
      <div className="hidden md:flex">
        <Sidebar footer={sidebarFooter} />
      </div>

      <div
        className={cn("fixed inset-0 z-40 bg-black/50 backdrop-blur-xs md:hidden", mobileOpen ? "block" : "hidden")}
        onClick={() => setMobileOpen(false)}
      />
      <div className={cn("fixed inset-y-0 left-0 z-50 shadow-lg md:hidden", mobileOpen ? "flex" : "hidden")}>
        <Sidebar footer={sidebarFooter} onNavigate={() => setMobileOpen(false)} />
      </div>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-background md:my-2 md:mr-2 md:rounded-xl md:shadow-sm">
        <header className="flex h-14 shrink-0 items-center gap-3 border-b px-4 md:px-6">
          <Button variant="ghost" size="icon" className="-ml-1 size-8 md:hidden" onClick={() => setMobileOpen(true)} title="Menú">
            <Menu size={16} />
          </Button>
          <Breadcrumb />
          <AgentStatusBadge agentInfo={agentInfo} />
          <span aria-hidden="true" className="hidden h-5 w-px bg-border sm:block" />
          <ThemeToggle />
        </header>
        <main className="min-h-0 flex-1 overflow-auto px-4 py-6 md:px-8 md:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
