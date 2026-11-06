import { LogIn, LogOut, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "./auth-context";

/** Pie del sidebar: usuario autenticado y cierre de sesión. */
export function UserMenu() {
  const { configured, user, login, logout } = useAuth();
  if (!configured) return null;

  if (!user) {
    return (
      <Button variant="outline" size="sm" className="w-full gap-2" onClick={() => login()}>
        <LogIn size={14} /> Iniciar sesión
      </Button>
    );
  }

  const name = user.profile.name ?? user.profile.preferred_username ?? "Usuario";
  return (
    <div className="flex items-center gap-2">
      <div className="rounded-full bg-primary/10 p-1.5 text-primary">
        <UserRound size={14} />
      </div>
      <div className="min-w-0 flex-1 leading-tight">
        <p className="truncate text-xs font-semibold" title={name}>
          {name}
        </p>
        {user.profile.email && <p className="truncate text-[11px] text-muted-foreground">{user.profile.email}</p>}
      </div>
      <Button variant="ghost" size="icon" className="size-7" onClick={() => logout()} title="Cerrar sesión">
        <LogOut size={14} />
      </Button>
    </div>
  );
}
