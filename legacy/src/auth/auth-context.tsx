import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { User } from "oidc-client-ts";
import { AUTH_CONFIGURED, config } from "@/config/env";
import { getUserManager } from "./oidc";
import { hasAdminRole } from "./roles";

export interface AuthState {
  /** Issuer, client and project are configured. */
  configured: boolean;
  loading: boolean;
  user: User | null;
  /** From the token's roles; null = the token carries no roles. */
  isAdmin: boolean | null;
  error: string | null;
  login: (returnTo?: string) => Promise<void>;
  logout: () => Promise<void>;
  /** Current access token, or null if the user must sign in again. */
  getAccessToken: () => string | null;
  /** Called by the API client on a 401. */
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
    // Expired or rejected token: drop it so RequireAuth asks for login again.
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
