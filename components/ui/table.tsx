import type { ComponentProps, JSX, ReactNode } from 'react';
import { cn } from '@/lib/utils';

// Bordered, horizontally scrollable table
export const Table = ({ className, ...props }: ComponentProps<'table'>): JSX.Element => (
  <div className="w-full overflow-x-auto rounded-lg border bg-background">
    <table className={cn('w-full text-xs', className)} {...props} />
  </div>
);

export const THead = (props: ComponentProps<'thead'>): JSX.Element => <thead className="border-b bg-card text-left" {...props} />;

export const Th = ({ className, ...props }: ComponentProps<'th'>): JSX.Element => <th className={cn('px-4 py-2.5 text-[10px] font-semibold tracking-wider whitespace-nowrap text-muted-foreground uppercase', className)} {...props} />;

export const Tr = ({ className, ...props }: ComponentProps<'tr'>): JSX.Element => <tr className={cn('border-b border-border/50 transition-colors last:border-0 hover:bg-primary/[0.03]', className)} {...props} />;

export const Td = ({ className, ...props }: ComponentProps<'td'>): JSX.Element => <td className={cn('px-4 py-2.5 align-middle', className)} {...props} />;

// Full-width row for loading/empty states
export const EmptyRow = ({ colSpan, children }: { colSpan: number; children: ReactNode }): JSX.Element => (
  <tr>
    <td colSpan={colSpan} className="px-4 py-12 text-center text-sm text-muted-foreground">
      {children}
    </td>
  </tr>
);
