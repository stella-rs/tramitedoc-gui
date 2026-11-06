import type { ReactNode } from "react";
import { NavLink } from "react-router";
import { PenTool } from "lucide-react";
import { ADMIN_ENABLED } from "@/config/env";
import { cn } from "@/lib/utils";
import { visibleSections } from "./nav-items";

interface SidebarProps {
  footer?: ReactNode;
  onNavigate?: () => void;
}

export function Sidebar({ footer, onNavigate }: SidebarProps) {
  return (
    <aside className="flex h-full w-60 shrink-0 flex-col border-r bg-muted/30">
      <div className="flex items-center gap-2.5 px-4 py-4 border-b">
        <div className="rounded-lg bg-primary p-1.5 text-primary-foreground">
          <PenTool size={18} />
        </div>
        <div className="leading-tight">
          <p className="text-sm font-bold">Tramitedoc</p>
          <p className="text-[11px] text-muted-foreground">{ADMIN_ENABLED ? "Consola de administración" : "Firma GRA"}</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto custom-scrollbar px-2 py-3 space-y-4">
        {visibleSections(ADMIN_ENABLED).map((section) => (
          <div key={section.title} className="space-y-1">
            <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{section.title}</p>
            {section.items.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors",
                    isActive ? "bg-primary/10 text-primary" : "text-foreground/80 hover:bg-accent hover:text-accent-foreground"
                  )
                }
              >
                <Icon size={16} /> {label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {footer && <div className="border-t p-3">{footer}</div>}
    </aside>
  );
}
