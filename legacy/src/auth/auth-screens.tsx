import type { ReactNode } from "react";
import { Loader2, LogIn, ShieldAlert, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";

function Screen({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center">
      <div className="rounded-full bg-brand-soft p-4 text-brand">{icon}</div>
      <h2 className="text-lg font-bold">{title}</h2>
      {children}
    </div>
  );
}

export function AuthLoading() {
  return (
    <div className="flex justify-center py-16">
      <Loader2 size={28} className="animate-spin text-brand" />
    </div>
  );
}

export function LoginScreen({ onLogin, error }: { onLogin: () => void; error: string | null }) {
  return (
    <Screen icon={<img src="/logo.png" alt="" className="size-16 object-contain" />} title="Inicia sesión">
      <p className="text-sm text-muted-foreground">
        La administración de Tramitedoc requiere una cuenta de Zitadel con el rol <code>admin</code> del proyecto.
      </p>
      <Button onClick={onLogin} className="gap-2">
        <LogIn size={16} /> Iniciar sesión con Zitadel
      </Button>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </Screen>
  );
}

export function NotAdminScreen({ onLogout, onRetry }: { onLogout: () => void; onRetry?: () => void }) {
  return (
    <Screen icon={<ShieldAlert size={32} />} title="No tienes rol admin">
      <p className="text-sm text-muted-foreground">
        Tu cuenta inició sesión, pero no tiene el rol <code>admin</code> en el proyecto de Tramitedoc. Pide a OTIC que te
        lo asigne en Zitadel y vuelve a iniciar sesión.
      </p>
      <div className="flex gap-2">
        {onRetry && (
          <Button variant="outline" onClick={onRetry}>
            Reintentar
          </Button>
        )}
        <Button variant="secondary" onClick={onLogout}>
          Cerrar sesión
        </Button>
      </div>
    </Screen>
  );
}

export function NotConfiguredScreen() {
  return (
    <Screen icon={<Settings2 size={32} />} title="Falta configuración">
      <p className="text-sm text-muted-foreground">
        Esta compilación no tiene configurado el acceso a la API. Define <code>APP__API__URL</code>,{" "}
        <code>APP__ZITADEL__ISSUER</code>, <code>APP__ZITADEL__CLIENT_ID</code> y <code>APP__ZITADEL__PROJECT_ID</code>{" "}
        (ver <code>.env.example</code>) y vuelve a compilar.
      </p>
    </Screen>
  );
}
