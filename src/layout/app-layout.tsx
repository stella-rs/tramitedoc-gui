import { useState, type ReactNode } from "react";
import { Link, Outlet, useLocation } from "react-router";
import { ChevronRight, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { AgentStatusBadge } from "@/components/agent-status-badge";
import { ADMIN_ENABLED } from "@/config/env";
import { useAgentWebSocket } from "@/hooks/agent-websocket";
import { cn } from "@/lib/utils";
import { BreadcrumbProvider, useBreadcrumbDetail } from "./breadcrumb-context";
import { breadcrumbTrail } from "./nav-items";
import { Sidebar } from "./sidebar";

interface AppLayoutProps {
  /** Right end of the header (e.g. the signed-in user). */
  headerEnd?: ReactNode;
}

function Breadcrumb() {
  const { pathname } = useLocation();
  const trail = breadcrumbTrail(pathname, ADMIN_ENABLED, useBreadcrumbDetail());
  return (
    <nav aria-label="Ruta" className="min-w-0 flex-1">
      <ol className="flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
        <li className="hidden sm:block">Consola</li>
        {trail.map((crumb, i) => {
          const last = i === trail.length - 1;
          return (
            <li
              key={`${i}-${crumb.label}`}
              aria-current={last ? "page" : undefined}
              className={cn("flex min-w-0 items-center gap-1.5", last ? "font-medium text-foreground" : "hidden shrink-0 sm:flex")}
            >
              <ChevronRight aria-hidden="true" className={cn("size-3.5 shrink-0", i === 0 && "hidden sm:block")} />
              {crumb.to && !last ? (
                <Link to={crumb.to} className="rounded-sm transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
                  {crumb.label}
                </Link>
              ) : (
                <span className="truncate">{crumb.label}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function AppLayout({ headerEnd }: AppLayoutProps) {
  const { agentInfo } = useAgentWebSocket();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <BreadcrumbProvider>
    <div className="flex h-dvh w-full overflow-hidden bg-sidebar">
      <div className="hidden md:flex">
        <Sidebar />
      </div>

      <div
        className={cn("fixed inset-0 z-40 bg-black/50 backdrop-blur-xs md:hidden", mobileOpen ? "block" : "hidden")}
        onClick={() => setMobileOpen(false)}
      />
      <div className={cn("fixed inset-y-0 left-0 z-50 shadow-lg md:hidden", mobileOpen ? "flex" : "hidden")}>
        <Sidebar onNavigate={() => setMobileOpen(false)} />
      </div>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex h-14 shrink-0 items-center gap-3 border-b px-4 md:px-6">
          <Button variant="ghost" size="icon" className="-ml-1 size-8 md:hidden" onClick={() => setMobileOpen(true)} title="Menú">
            <Menu size={16} />
          </Button>
          <Breadcrumb />
          <AgentStatusBadge agentInfo={agentInfo} compact />
          <span aria-hidden="true" className="hidden h-5 w-px bg-border sm:block" />
          <ThemeToggle />
          {headerEnd}
        </header>
        <main className="min-h-0 flex-1 overflow-auto px-4 py-6 md:px-8 md:py-8">
          <Outlet />
        </main>
      </div>
    </div>
    </BreadcrumbProvider>
  );
}
