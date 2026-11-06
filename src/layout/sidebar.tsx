import type { ReactNode } from "react";
import { NavLink } from "react-router";
import { PenTool } from "lucide-react";
import { ADMIN_ENABLED } from "@/config/env";
import { cn } from "@/lib/utils";
import { HOME_ITEM, visibleSections, type NavItem } from "./nav-items";

interface SidebarProps {
  footer?: ReactNode;
  onNavigate?: () => void;
}

function NavItemLink({ item, nested, onNavigate }: { item: NavItem; nested?: boolean; onNavigate?: () => void }) {
  const { to, label, icon: Icon } = item;
  return (
    <NavLink
      to={to}
      end={to === "/"}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          "flex h-8 items-center gap-2.5 rounded-md px-2 text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
          isActive ? "bg-brand-soft font-medium text-brand" : "text-foreground/80 hover:bg-accent hover:text-foreground"
        )
      }
    >
      {({ isActive }) => (
        <>
          {nested && isActive && <span aria-hidden="true" className="absolute inset-y-1 -left-[9px] w-0.5 rounded-full bg-brand" />}
          <Icon size={16} className={cn("shrink-0", !isActive && "text-foreground/55")} />
          <span className="truncate">{label}</span>
        </>
      )}
    </NavLink>
  );
}

export function Sidebar({ footer, onNavigate }: SidebarProps) {
  return (
    <aside className="flex h-full w-60 shrink-0 flex-col bg-sidebar">
      <div className="flex items-center gap-3 px-4 py-4">
        <div className="flex size-8 shrink-0 items-center justify-center text-brand">
          <PenTool size={20} />
        </div>
        <div className="grid leading-tight">
          <p className="truncate text-base font-light tracking-tight">tramitedoc</p>
          <p className="truncate text-[11px] text-muted-foreground">{ADMIN_ENABLED ? "Consola de administración" : "Firma GRA"}</p>
        </div>
      </div>

      <nav className="flex-1 space-y-4 overflow-y-auto px-2 py-2">
        {ADMIN_ENABLED && <NavItemLink item={HOME_ITEM} onNavigate={onNavigate} />}
        {visibleSections(ADMIN_ENABLED).map((section) => (
          <div key={section.title}>
            <p className="flex h-8 items-center px-2 text-[13px] font-medium text-foreground/70">{section.title}</p>
            <ul className="ml-[15px] flex flex-col gap-0.5 border-l py-0.5 pl-2">
              {section.items.map((item) => (
                <li key={item.to} className="relative">
                  <NavItemLink item={item} nested onNavigate={onNavigate} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {footer && <div className="border-t p-3">{footer}</div>}
    </aside>
  );
}
