'use client';

import { createContext, useContext, useId, type ComponentProps, type JSX, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface TabsContextValue {
  value: string;
  onValueChange: (value: string) => void;
  baseId: string;
}

const TabsContext = createContext<TabsContextValue | null>(null);

const useTabs = (): TabsContextValue => {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error('Tabs components must be inside <Tabs>.');
  return ctx;
};

const tabId = (baseId: string, value: string): string => `${baseId}-tab-${value}`;
const panelId = (baseId: string, value: string): string => `${baseId}-panel-${value}`;

interface TabsProps {
  value: string;
  onValueChange: (value: string) => void;
  className?: string;
  children: ReactNode;
}

// Controlled tabs (WAI-ARIA pattern): arrow keys, Home and End move between tabs
export const Tabs = ({ value, onValueChange, className, children }: TabsProps): JSX.Element => {
  const baseId = useId();
  return (
    <TabsContext.Provider value={{ value, onValueChange, baseId }}>
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  );
};

export const TabsList = ({ className, onKeyDown, ...props }: ComponentProps<'div'>): JSX.Element => {
  const { onValueChange } = useTabs();

  // Roving focus: the arrow keys focus and activate the next/previous enabled tab
  const keyDown = (e: KeyboardEvent<HTMLDivElement>): void => {
    onKeyDown?.(e);
    const tabs = [...e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]:not([disabled])')];
    const current = tabs.indexOf(document.activeElement as HTMLButtonElement);
    if (current < 0) return;
    const next = { ArrowRight: current + 1, ArrowLeft: current - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const tab = tabs[(next + tabs.length) % tabs.length];
    tab.focus();
    if (tab.dataset.value) onValueChange(tab.dataset.value);
  };

  return <div role="tablist" aria-orientation="horizontal" className={cn('flex items-center gap-1 overflow-x-auto border-b', className)} onKeyDown={keyDown} {...props} />;
};

export const TabsTrigger = ({ value, className, children, ...props }: Omit<ComponentProps<'button'>, 'value'> & { value: string }): JSX.Element => {
  const ctx = useTabs();
  const selected = ctx.value === value;
  return (
    <button
      type="button"
      role="tab"
      id={tabId(ctx.baseId, value)}
      aria-controls={panelId(ctx.baseId, value)}
      aria-selected={selected}
      tabIndex={selected ? 0 : -1}
      data-value={value}
      data-state={selected ? 'active' : 'inactive'}
      onClick={(): void => ctx.onValueChange(value)}
      className={cn(
        'relative -mb-px inline-flex h-10 shrink-0 items-center gap-2 rounded-t-md border-b-2 border-transparent px-3 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none',
        'hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50',
        'data-[state=active]:border-brand data-[state=active]:text-foreground [&_svg]:shrink-0',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
};

// Inactive panels stay mounted (hidden) so their state — e.g. test results — survives a tab switch
export const TabsContent = ({ value, className, ...props }: Omit<ComponentProps<'div'>, 'value'> & { value: string }): JSX.Element => {
  const ctx = useTabs();
  const selected = ctx.value === value;
  return <div role="tabpanel" id={panelId(ctx.baseId, value)} aria-labelledby={tabId(ctx.baseId, value)} hidden={!selected} tabIndex={0} className={cn('outline-none', className)} {...props} />;
};
