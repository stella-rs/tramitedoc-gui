'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { JSX } from 'react';
import { ADMIN_ENABLED } from '@/lib/env';
import { cn } from '@/lib/utils';
import { BUILD_NAV_ACCESS, HOME_ITEM, normalizePath, visibleSections } from './nav-items';
import type { NavItemLinkProps, SidebarProps } from './types';

const NavItemLink = ({ item, nested, onNavigate }: NavItemLinkProps): JSX.Element => {
  const pathname = normalizePath(usePathname());
  const { to, label, icon: Icon } = item;
  const isActive = to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`);
  return (
    <Link href={to} onClick={onNavigate} aria-current={isActive ? 'page' : undefined} className={cn('flex h-8 items-center gap-2.5 rounded-md px-2 text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50', isActive ? 'bg-brand-soft font-medium text-brand' : 'text-foreground/80 hover:bg-accent hover:text-foreground')}>
      {nested && isActive && <span aria-hidden="true" className="absolute inset-y-1 -left-[9px] w-0.5 rounded-full bg-brand" />}
      <Icon size={16} className={cn('shrink-0', !isActive && 'text-foreground/55')} />
      <span className="truncate">{label}</span>
    </Link>
  );
};

// Brand plus the navigation groups (admin pages with admin access, agent pages only on desktop)
export const Sidebar = ({ onNavigate }: SidebarProps): JSX.Element => (
  <aside className="flex h-full w-60 shrink-0 flex-col bg-sidebar">
    <div className="flex items-center gap-3 px-4 py-4">
      {/* eslint-disable-next-line @next/next/no-img-element -- static export, images are unoptimized anyway */}
      <img src="/logo.png" alt="" className="size-8 shrink-0 object-contain" />
      <div className="grid leading-tight">
        <p className="truncate text-base font-light tracking-tight">tramitedoc</p>
        <p className="truncate text-[11px] text-muted-foreground">{ADMIN_ENABLED ? 'Consola de administración' : 'Firma'}</p>
      </div>
    </div>

    <nav className="flex-1 space-y-4 overflow-y-auto px-2 py-2">
      {ADMIN_ENABLED && <NavItemLink item={HOME_ITEM} onNavigate={onNavigate} />}
      {visibleSections(BUILD_NAV_ACCESS).map((section): JSX.Element => (
        <div key={section.title}>
          <p className="flex h-8 items-center px-2 text-[13px] font-medium text-foreground/70">{section.title}</p>
          <ul className="ml-[15px] flex flex-col gap-0.5 border-l py-0.5 pl-2">
            {section.items.map((item): JSX.Element => (
              <li key={item.to} className="relative">
                <NavItemLink item={item} nested onNavigate={onNavigate} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  </aside>
);
