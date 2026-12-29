'use client';

import { ChevronDown, LogIn, LogOut } from 'lucide-react';
import { useEffect, useId, useRef, useState, type JSX } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useAuth } from '../hooks/use-auth';

const Divider = (): JSX.Element => <span aria-hidden="true" className="hidden h-7 w-px bg-primary-foreground/20 sm:block" />;

// Up to two initials from the display name
const initials = (name: string): string => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : (parts[0] ?? '?').slice(0, 2);
  return letters.toUpperCase();
};

// Header (top-right) control: signed-in user with a small menu, or the sign-in button
export const UserMenu = (): JSX.Element | null => {
  const { configured, user, login, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent): void => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent): void => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return (): void => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!configured) return null;

  if (!user) {
    return (
      <>
        <Divider />
        <Button variant="outline" size="sm" className="gap-1.5" onClick={(): void => void login()}>
          <LogIn size={14} /> <span className="hidden sm:inline">Iniciar sesión</span>
        </Button>
      </>
    );
  }

  const name = user.profile.name ?? user.profile.preferred_username ?? 'Usuario';
  const email = user.profile.email;

  return (
    <>
      <Divider />
      <div ref={rootRef} className="relative">
        <button ref={triggerRef} type="button" aria-haspopup="menu" aria-expanded={open} aria-controls={open ? menuId : undefined} title={name} onClick={(): void => setOpen((o) => !o)} className={cn('flex h-10 items-center gap-2 rounded-lg px-1.5 text-sm text-primary-foreground transition-colors outline-none hover:bg-primary-foreground/10 focus-visible:ring-2 focus-visible:ring-primary-foreground/50', open && 'bg-primary-foreground/10')}>
          <span aria-hidden="true" className="flex size-8 items-center justify-center rounded-full bg-primary-foreground text-[11px] font-semibold text-primary ring-2 ring-primary-foreground/30">
            {initials(name)}
          </span>
          <span className="hidden max-w-36 truncate font-semibold lg:block">{name}</span>
          <ChevronDown aria-hidden="true" size={14} className={cn('text-primary-foreground/70 transition-transform', open && 'rotate-180')} />
        </button>

        {open && (
          <div id={menuId} role="menu" aria-label="Cuenta" className="absolute top-full right-0 z-50 mt-2 w-64 overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-2xl shadow-black/10">
            <div className="flex items-center gap-3 border-b px-3 py-3">
              <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xs font-semibold text-brand">
                {initials(name)}
              </span>
              <div className="min-w-0 leading-tight">
                <p className="truncate text-sm font-semibold">{name}</p>
                {email && <p className="truncate text-xs text-muted-foreground">{email}</p>}
              </div>
            </div>
            <div className="p-1">
              <button
                type="button"
                role="menuitem"
                autoFocus
                onClick={(): void => {
                  setOpen(false);
                  void logout();
                }}
                className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-sm outline-none hover:bg-accent focus-visible:bg-accent"
              >
                <LogOut size={14} className="text-muted-foreground" /> Cerrar sesión
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
};
