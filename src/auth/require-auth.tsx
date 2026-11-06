import { Outlet } from "react-router";
import { useAuth } from "./auth-context";
import { AuthLoading, LoginScreen, NotAdminScreen, NotConfiguredScreen } from "./auth-screens";

/** Protege las páginas de administración: login de Zitadel + rol admin. */
export function RequireAuth() {
  const auth = useAuth();
  if (!auth.configured) return <NotConfiguredScreen />;
  if (auth.loading) return <AuthLoading />;
  if (!auth.user) return <LoginScreen onLogin={() => auth.login()} error={auth.error} />;
  if (auth.isAdmin === false) return <NotAdminScreen onLogout={auth.logout} />;
  return <Outlet />;
}
