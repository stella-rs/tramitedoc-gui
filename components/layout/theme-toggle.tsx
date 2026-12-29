'use client';

import { Monitor, Moon, Sun, type LucideIcon } from 'lucide-react';
import { useSyncExternalStore, type JSX } from 'react';
import { useTheme } from '@/components/providers/theme';
import type { Theme } from '@/components/providers/types';
import { cn } from '@/lib/utils';

const OPTIONS: { value: Theme; icon: LucideIcon; label: string }[] = [
  { value: 'system', icon: Monitor, label: 'Sistema' },
  { value: 'light', icon: Sun, label: 'Claro' },
  { value: 'dark', icon: Moon, label: 'Oscuro' },
];

const subscribeNoop = (): (() => void) => (): void => {};

// Three fixed buttons (System / Light / Dark); placeholder until mounted so the prerendered HTML matches
export const ThemeToggle = (): JSX.Element => {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribeNoop,
    (): boolean => true,
    (): boolean => false,
  );

  if (!mounted) return <div aria-hidden="true" className="h-[34px] w-[86px] shrink-0 rounded-lg bg-primary-foreground/10" />;

  return (
    <div role="radiogroup" aria-label="Tema de color" className="flex shrink-0 items-center gap-0.5 rounded-lg bg-primary-foreground/10 p-1">
      {OPTIONS.map(({ value, icon: Icon, label }): JSX.Element => (
        <button key={value} type="button" role="radio" aria-checked={theme === value} onClick={(): void => setTheme(value)} title={label} className={cn('flex cursor-pointer items-center justify-center rounded-md p-1.5 transition-all outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground/50', theme === value ? 'bg-primary-foreground text-primary shadow-sm' : 'text-primary-foreground/80 hover:text-primary-foreground')}>
          <Icon size={14} />
        </button>
      ))}
    </div>
  );
};
