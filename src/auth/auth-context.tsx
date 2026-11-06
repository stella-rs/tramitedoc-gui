import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { User } from "oidc-client-ts";
import { AUTH_CONFIGURED, config } from "@/config/env";
import { getUserManager } from "./oidc";
import { hasAdminRole } from "./roles";

export interface AuthState {
  /** Hay issuer/client/proyecto configurados. */
  configured: boolean;
  loading: boolean;
  user: User | null;
  /** true/false según los roles del token; null = el token no trae roles. */
  isAdmin: boolean | null;
  error: string | null;
  login: (returnTo?: string) => Promise<void>;
  logout: () => Promise<void>;
  /** Access token vigente, o null si hay que volver a iniciar sesión. */
  getAccessToken: () => string | null;
  /** Llamado por el cliente de la API ante un 401. */
  handleUnauthorized: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

function currentPath(): string {
  return window.location.pathname + window.location.search;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(AUTH_CONFIGURED);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!AUTH_CONFIGURED) return;
    const um = getUserManager();
    const onLoaded = (u: User) => setUser(u);
    const onUnloaded = () => setUser(null);
    um.events.addUserLoaded(onLoaded);
    um.events.addUserUnloaded(onUnloaded);
    um.getUser()
      .then((u) => setUser(u && !u.expired ? u : null))
      .catch((err) => setError(err instanceof Error ? err.message : String(err)))
      .finally(() => setLoading(false));
    return () => {
      um.events.removeUserLoaded(onLoaded);
      um.events.removeUserUnloaded(onUnloaded);
    };
  }, []);

  const login = useCallback(async (returnTo?: string) => {
    setError(null);
    try {
      await getUserManager().signinRedirect({ state: { returnTo: returnTo ?? currentPath() } });
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo contactar a Zitadel.");
    }
  }, []);

  const logout = useCallback(async () => {
    const um = getUserManager();
    try {
      await um.signoutRedirect();
    } catch {
      await um.removeUser();
      setUser(null);
    }
  }, []);

  const getAccessToken = useCallback(() => {
    if (!user || user.expired) return null;
    return user.access_token;
  }, [user]);

  const handleUnauthorized = useCallback(() => {
    // Token vencido o rechazado: se descarta y RequireAuth vuelve a pedir login.
    getUserManager().removeUser().catch(() => {});
    setUser(null);
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      configured: AUTH_CONFIGURED,
      loading,
      user,
      isAdmin: user ? hasAdminRole(user.access_token, user.profile, config.zitadelProjectId) : null,
      error,
      login,
      logout,
      getAccessToken,
      handleUnauthorized,
    }),
    [loading, user, error, login, logout, getAccessToken, handleUnauthorized]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return ctx;
}
