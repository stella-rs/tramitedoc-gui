'use client';

import { ChevronRight, Menu } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, type JSX } from 'react';
import { AgentHeaderStatus } from '@/features/agent/components/agent-header-status';
import { UserMenu } from '@/features/auth/components/user-menu';
import { ADMIN_ENABLED, AGENT_ENABLED } from '@/lib/env';
import { cn } from '@/lib/utils';
import { BreadcrumbProvider, useBreadcrumbDetail } from './breadcrumb-context';
import { BUILD_NAV_ACCESS, breadcrumbTrail } from './nav-items';
import { Sidebar } from './sidebar';
import { ThemeToggle } from './theme-toggle';
import type { AppShellProps } from './types';

// Consola › section › sub-page (the detail label comes from useBreadcrumbTitle)
const BreadcrumbNav = (): JSX.Element => {
  const pathname = usePathname();
  const trail = breadcrumbTrail(pathname, BUILD_NAV_ACCESS, useBreadcrumbDetail());
  return (
    <nav aria-label="Ruta" className="min-w-0 flex-1">
      <ol className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
        <li className="hidden sm:block">Consola</li>
        {trail.map((crumb, i): JSX.Element => {
          const last = i === trail.length - 1;
          return (
            <li key={`${i}-${crumb.label}`} aria-current={last ? 'page' : undefined} className={cn('flex min-w-0 items-center gap-1.5', last ? 'font-medium text-foreground' : 'hidden shrink-0 sm:flex')}>
              <ChevronRight aria-hidden="true" className={cn('size-3.5 shrink-0', i === 0 && 'hidden sm:block')} />
              {crumb.to && !last ? (
                <Link href={crumb.to} className="rounded-sm transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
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
};

// Console frame, same look as sgd-app: primary header, route bar with the agent status (desktop), sidebar and content panels
export const AppShell = ({ children }: AppShellProps): JSX.Element => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <BreadcrumbProvider>
      <div className="flex h-dvh w-full flex-col overflow-hidden bg-muted text-foreground">
        <header className="relative z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-black/10 bg-primary px-3 text-primary-foreground shadow-sm sm:h-16 sm:px-4">
          <div className="flex min-w-0 items-center gap-2">
            <button type="button" onClick={(): void => setMobileOpen(true)} aria-label="Abrir menú" className="flex size-9 shrink-0 items-center justify-center rounded-lg text-primary-foreground/90 transition-colors outline-none hover:bg-primary-foreground/10 focus-visible:ring-2 focus-visible:ring-primary-foreground/50 md:hidden">
              <Menu size={20} />
            </button>
            <Link href={ADMIN_ENABLED ? '/' : '/sign'} className="flex min-w-0 items-center gap-3 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground/50">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-white p-1 shadow-sm ring-1 ring-black/5 sm:size-10">
                {/* eslint-disable-next-line @next/next/no-img-element -- static export, images are unoptimized anyway */}
                <img src="/logo.png" alt="" className="size-full object-contain" />
              </span>
              <span className="min-w-0 border-l border-primary-foreground/20 pl-3">
                <span className="block truncate text-sm leading-tight font-bold sm:text-base">Tramitedoc</span>
                <span className="hidden truncate text-[11px] font-medium tracking-wide text-primary-foreground/75 uppercase sm:block">{ADMIN_ENABLED ? 'Consola de administración' : 'Firma'}</span>
              </span>
            </Link>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <ThemeToggle />
            {ADMIN_ENABLED && <UserMenu />}
          </div>
        </header>

        <div className="flex h-11 shrink-0 items-center gap-3 border-b bg-background px-4">
          <BreadcrumbNav />
          {AGENT_ENABLED && <AgentHeaderStatus />}
        </div>

        <div className={cn('fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden', mobileOpen ? 'block' : 'hidden')} onClick={(): void => setMobileOpen(false)} />
        <div className={cn('fixed inset-y-0 left-0 z-50 shadow-lg md:hidden', mobileOpen ? 'flex' : 'hidden')}>
          <Sidebar onNavigate={(): void => setMobileOpen(false)} />
        </div>

        <div className="flex min-h-0 flex-1 gap-2 p-1.5 sm:p-2">
          <div className="hidden md:flex">
            <Sidebar />
          </div>
          <main className="min-w-0 flex-1 overflow-auto rounded-sm border bg-card px-4 py-5 text-card-foreground shadow-sm md:px-6">{children}</main>
        </div>
      </div>
    </BreadcrumbProvider>
  );
};
