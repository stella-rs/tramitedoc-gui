'use client';

import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type JSX } from 'react';
import { Button } from '@/components/ui/button';
import { getUserManager } from '../lib/oidc';
import type { LoginRedirectState } from '../types';

// Zitadel's redirect target: exchanges the code (PKCE) for the tokens and returns to the original page
export const CallbackPage = (): JSX.Element => {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    getUserManager()
      .signinRedirectCallback()
      .then((user): void => {
        const state = user.state as LoginRedirectState | undefined;
        const returnTo = state?.returnTo?.startsWith('/') && !state.returnTo.startsWith('/callback') ? state.returnTo : '/';
        router.replace(returnTo);
      })
      .catch((err: unknown): void => setError(err instanceof Error ? err.message : String(err)));
  }, [router]);

  return (
    <div className="flex h-screen flex-col items-center justify-center gap-4 bg-background text-center">
      {error ? (
        <>
          <p className="text-sm font-semibold text-destructive">No se pudo completar el inicio de sesión</p>
          <p className="max-w-md text-xs text-muted-foreground">{error}</p>
          <Button variant="outline" size="sm" onClick={(): void => router.replace('/')}>
            Volver al inicio
          </Button>
        </>
      ) : (
        <>
          <Loader2 size={32} className="animate-spin text-brand" />
          <p className="text-sm text-muted-foreground">Iniciando sesión…</p>
        </>
      )}
    </div>
  );
};
