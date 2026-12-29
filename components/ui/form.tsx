'use client';

import { useId, type ComponentProps, type JSX, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

const controlClass = 'flex h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-3 text-sm shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-destructive aria-[invalid=true]:ring-3 aria-[invalid=true]:ring-destructive/20 dark:bg-input/30';

export const Input = ({ className, ...props }: ComponentProps<'input'>): JSX.Element => <input className={cn(controlClass, className)} {...props} />;

export const Select = ({ className, ...props }: ComponentProps<'select'>): JSX.Element => <select className={cn(controlClass, 'pr-8', className)} {...props} />;

interface FieldProps {
  label: string;
  htmlFor?: string;
  hint?: ReactNode;
  error?: string;
  className?: string;
  children: ReactNode;
}

// Label + control + hint or error
export const Field = ({ label, htmlFor, hint, error, className, children }: FieldProps): JSX.Element => (
  <div className={cn('space-y-1.5', className)}>
    <label htmlFor={htmlFor} className="text-xs font-medium text-foreground/80">
      {label}
    </label>
    {children}
    {error ? <p className="text-[11px] text-destructive">{error}</p> : hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
  </div>
);

interface CheckboxProps extends Omit<ComponentProps<'input'>, 'type'> {
  label: ReactNode;
  description?: ReactNode;
}

// Native checkbox with a label and an optional description
export const Checkbox = ({ label, description, className, id, ...props }: CheckboxProps): JSX.Element => {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <label htmlFor={inputId} className={cn('flex cursor-pointer items-start gap-2.5', className)}>
      <input id={inputId} type="checkbox" className="mt-0.5 size-4 accent-primary" {...props} />
      <span className="space-y-0.5">
        <span className="block text-sm font-medium">{label}</span>
        {description && <span className="block text-[11px] text-muted-foreground">{description}</span>}
      </span>
    </label>
  );
};
