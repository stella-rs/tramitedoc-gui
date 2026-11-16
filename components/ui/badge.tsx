import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps, JSX } from 'react';
import { cn } from '@/lib/utils';

const badgeVariants = cva('inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 rounded-full border border-transparent px-2 text-xs font-medium whitespace-nowrap', {
  variants: {
    variant: {
      default: 'bg-brand-soft text-brand',
      secondary: 'bg-secondary text-secondary-foreground',
      success: 'bg-success/10 text-success',
      warning: 'bg-warning/10 text-warning',
      destructive: 'bg-destructive/10 text-destructive dark:bg-destructive/20',
      outline: 'border-border text-foreground',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

// Small status pill
const Badge = ({ className, variant, ...props }: ComponentProps<'span'> & VariantProps<typeof badgeVariants>): JSX.Element => <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />;

export { Badge, badgeVariants };
