'use client';

import { Eye, EyeOff, Key, ShieldCheck } from 'lucide-react';
import type { JSX } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { usePinInput } from '../hooks/use-pin-input';
import type { PinModalProps } from '../types';

// Asks for the certificate PIN right before signing
export const PinModal = ({ isOpen, onConfirm, onCancel, title = 'Clave de Firma', description = 'Ingresa el PIN de tu certificado digital para continuar.', label = 'PIN de Firma', placeholder = '••••••', error }: PinModalProps): JSX.Element => {
  const input = usePinInput(onConfirm, onCancel);

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open): void => {
        if (!open) input.cancel();
      }}
    >
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <div className="mb-1 flex items-center gap-3">
            <div className="rounded-lg bg-brand-soft p-2 text-brand">
              <ShieldCheck size={20} />
            </div>
            <div>
              <DialogTitle className="text-base">{title}</DialogTitle>
              <DialogDescription className="text-xs">{description}</DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="py-2">
          <label htmlFor="sign-pin" className="mb-2 flex items-center gap-2 text-xs font-semibold text-foreground/80">
            <Key size={13} className="text-brand" />
            {label}
          </label>
          <div className="relative">
            <input
              id="sign-pin"
              autoComplete="off"
              aria-invalid={!!error}
              aria-describedby={error ? 'sign-pin-error' : undefined}
              type={input.showPin ? 'text' : 'password'}
              autoFocus
              value={input.pin}
              onChange={(e): void => input.setPin(e.target.value)}
              onKeyDown={(e): void => {
                if (e.key === 'Enter') input.confirm();
              }}
              placeholder={placeholder}
              className="flex h-10 w-full rounded-md border border-brand/30 bg-transparent px-3 py-2 pr-10 text-sm tracking-widest placeholder:tracking-normal placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
            />
            <button type="button" onClick={input.toggleShowPin} className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground" tabIndex={-1} aria-label={input.showPin ? 'Ocultar clave' : 'Mostrar clave'}>
              {input.showPin ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {error && (
            <p id="sign-pin-error" role="alert" className="mt-1.5 text-xs text-destructive">
              {error}
            </p>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={input.cancel}>
            Cancelar
          </Button>
          <Button onClick={input.confirm} disabled={!input.pin} className="gap-2">
            <Key size={14} />
            Confirmar y Firmar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
