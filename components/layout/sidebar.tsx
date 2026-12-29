'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { JSX } from 'react';
import { ADMIN_ENABLED } from '@/lib/env';
import { cn } from '@/lib/utils';
import { BUILD_NAV_ACCESS, HOME_ITEM, normalizePath, visibleSections } from './nav-items';
import type { NavItemLinkProps, SidebarProps } from './types';

const NavItemLink = ({ item, onNavigate }: NavItemLinkProps): JSX.Element => {
  const pathname = normalizePath(usePathname());
  const { to, label, icon: Icon } = item;
  const isActive = to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`);
  return (
    <Link href={to} onClick={onNavigate} aria-current={isActive ? 'page' : undefined} className={cn('flex h-9 items-center gap-2.5 rounded-lg px-3 text-[13px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary/40', isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-accent hover:text-foreground')}>
      <Icon size={16} className="shrink-0" />
      <span className="truncate">{label}</span>
    </Link>
  );
};

// Navigation groups (admin pages with admin access, agent pages only on desktop)
export const Sidebar = ({ onNavigate }: SidebarProps): JSX.Element => (
  <aside className="flex h-full w-60 shrink-0 flex-col overflow-hidden border bg-card text-card-foreground shadow-sm md:rounded-sm">
    <nav className="flex-1 space-y-4 overflow-y-auto p-2">
      {ADMIN_ENABLED && <NavItemLink item={HOME_ITEM} onNavigate={onNavigate} />}
      {visibleSections(BUILD_NAV_ACCESS).map((section): JSX.Element => (
        <div key={section.title}>
          <p className="flex h-7 items-center px-3 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">{section.title}</p>
          <ul className="flex flex-col gap-0.5">
            {section.items.map((item): JSX.Element => (
              <li key={item.to}>
                <NavItemLink item={item} onNavigate={onNavigate} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  </aside>
);
