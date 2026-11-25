'use client';

import { LogIn } from 'lucide-react';
import type { JSX } from 'react';
import { Button } from '@/components/ui/button';
import type { AdminLoginNoticeProps } from '../types';

// The server options need the admin login (Zitadel, rol admin)
export const AdminLoginNotice = ({ session, what }: AdminLoginNoticeProps): JSX.Element => (
  <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-muted/30 p-3 text-xs text-muted-foreground">
    <span className="min-w-0 flex-1">{session.configured ? `Inicia sesión como administrador para ${what}.` : `Esta compilación no tiene la API configurada: no se puede ${what}.`}</span>
    {session.configured && (
      <Button size="sm" variant="outline" className="h-7 gap-1.5 text-xs" disabled={session.loading} onClick={session.login}>
        <LogIn size={12} /> Iniciar sesión
      </Button>
    )}
  </div>
);
