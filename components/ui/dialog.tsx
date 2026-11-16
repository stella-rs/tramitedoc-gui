'use client';

import * as DialogPrimitive from '@radix-ui/react-dialog';
import { XIcon } from 'lucide-react';
import type { ComponentProps, JSX } from 'react';
import { cn } from '@/lib/utils';

const Dialog = (props: ComponentProps<typeof DialogPrimitive.Root>): JSX.Element => <DialogPrimitive.Root data-slot="dialog" {...props} />;

const DialogPortal = (props: ComponentProps<typeof DialogPrimitive.Portal>): JSX.Element => <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />;

const DialogOverlay = ({ className, ...props }: ComponentProps<typeof DialogPrimitive.Overlay>): JSX.Element => <DialogPrimitive.Overlay data-slot="dialog-overlay" className={cn('fixed inset-0 z-50 bg-black/50 backdrop-blur-xs', className)} {...props} />;

// Centered modal with overlay and an optional close button
const DialogContent = ({ className, children, showCloseButton = true, ...props }: ComponentProps<typeof DialogPrimitive.Content> & { showCloseButton?: boolean }): JSX.Element => (
  <DialogPortal data-slot="dialog-portal">
    <DialogOverlay />
    <DialogPrimitive.Content data-slot="dialog-content" className={cn('bg-popover text-popover-foreground fixed top-[50%] left-[50%] z-50 grid w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] gap-4 rounded-xl p-6 shadow-lg ring-1 ring-foreground/10 sm:max-w-lg', className)} {...props}>
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close className="absolute top-3 right-3 flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50">
          <XIcon className="size-4" />
          <span className="sr-only">Cerrar</span>
        </DialogPrimitive.Close>
      )}
    </DialogPrimitive.Content>
  </DialogPortal>
);

const DialogHeader = ({ className, ...props }: ComponentProps<'div'>): JSX.Element => <div data-slot="dialog-header" className={cn('flex flex-col gap-2 text-center sm:text-left', className)} {...props} />;

const DialogFooter = ({ className, ...props }: ComponentProps<'div'>): JSX.Element => <div data-slot="dialog-footer" className={cn('flex flex-col-reverse gap-2 sm:flex-row sm:justify-end', className)} {...props} />;

const DialogTitle = ({ className, ...props }: ComponentProps<typeof DialogPrimitive.Title>): JSX.Element => <DialogPrimitive.Title data-slot="dialog-title" className={cn('text-base leading-normal font-semibold tracking-tight', className)} {...props} />;

const DialogDescription = ({ className, ...props }: ComponentProps<typeof DialogPrimitive.Description>): JSX.Element => <DialogPrimitive.Description data-slot="dialog-description" className={cn('text-muted-foreground text-sm', className)} {...props} />;

export { Dialog, DialogPortal, DialogOverlay, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription };
