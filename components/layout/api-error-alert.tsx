'use client';

import { AlertCircle, ShieldAlert } from 'lucide-react';
import type { JSX } from 'react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { cn } from '@/lib/utils';
import type { ApiErrorAlertProps } from './types';

// Shows an API failure; 401 offers to sign in again, 403 explains the missing admin role
export const ApiErrorAlert = ({ error, className }: ApiErrorAlertProps): JSX.Element | null => {
  const { login } = useAuth();
  if (!error) return null;

  const failure = typeof error === 'string' ? { status: -1, message: error } : error;
  const forbidden = failure.status === 403;
  const unauthorized = failure.status === 401;

  return (
    <div role="alert" className={cn('flex items-start gap-3 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive', className)}>
      {forbidden ? <ShieldAlert size={18} className="shrink-0" /> : <AlertCircle size={18} className="shrink-0" />}
      <div className="flex-1 space-y-1">
        <p className="font-medium">{forbidden ? 'No tienes rol admin' : unauthorized ? 'Tu sesión expiró' : 'Ocurrió un error'}</p>
        <p className="text-xs opacity-90">{forbidden ? 'La API rechazó tu token: tu cuenta necesita el rol admin del proyecto en Zitadel.' : failure.message}</p>
      </div>
      {unauthorized && (
        <Button size="sm" variant="outline" onClick={(): void => void login()}>
          Iniciar sesión
        </Button>
      )}
    </div>
  );
};
