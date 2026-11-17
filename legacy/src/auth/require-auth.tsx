import { Outlet } from "react-router";
import { useAuth } from "./auth-context";
import { AuthLoading, LoginScreen, NotAdminScreen, NotConfiguredScreen } from "./auth-screens";

/** Guards the admin pages: Zitadel login plus the admin role. */
export function RequireAuth() {
  const auth = useAuth();
  if (!auth.configured) return <NotConfiguredScreen />;
  if (auth.loading) return <AuthLoading />;
  if (!auth.user) return <LoginScreen onLogin={() => auth.login()} error={auth.error} />;
  if (auth.isAdmin === false) return <NotAdminScreen onLogout={auth.logout} />;
  return <Outlet />;
}
