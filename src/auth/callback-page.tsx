import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getUserManager } from "./oidc";

/** Destino del redirect de Zitadel: canjea el code (PKCE) por los tokens. */
export function CallbackPage() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    getUserManager()
      .signinRedirectCallback()
      .then((user) => {
        const state = user.state as { returnTo?: string } | undefined;
        const returnTo = state?.returnTo?.startsWith("/") && !state.returnTo.startsWith("/callback") ? state.returnTo : "/";
        navigate(returnTo, { replace: true });
      })
      .catch((err) => setError(err instanceof Error ? err.message : String(err)));
  }, [navigate]);

  return (
    <div className="flex h-screen flex-col items-center justify-center gap-4 bg-background text-center">
      {error ? (
        <>
          <p className="text-sm font-semibold text-destructive">No se pudo completar el inicio de sesión</p>
          <p className="max-w-md text-xs text-muted-foreground">{error}</p>
          <Button variant="outline" size="sm" onClick={() => navigate("/", { replace: true })}>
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
}
