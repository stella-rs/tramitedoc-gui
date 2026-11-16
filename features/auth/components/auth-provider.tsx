'use client';

import type { User } from 'oidc-client-ts';
import { useCallback, useEffect, useLayoutEffect, useMemo, useState, type JSX } from 'react';
import { setTokenProvider, setUnauthorizedHandler } from '@/lib/api/client';
import { AUTH_CONFIGURED, config } from '@/lib/env';
import { AuthContext } from '../lib/auth-context';
import { getUserManager } from '../lib/oidc';
import { hasAdminRole } from '../lib/roles';
import type { AuthProviderProps, AuthState } from '../types';

const currentPath = (): string => window.location.pathname + window.location.search;

// Zitadel session (oidc-client-ts) for the admin pages; registers the token and the 401 handler with lib/api/client
export const AuthProvider = ({ children }: AuthProviderProps): JSX.Element => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(AUTH_CONFIGURED);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!AUTH_CONFIGURED) return;
    const um = getUserManager();
    const onLoaded = (u: User): void => setUser(u);
    const onUnloaded = (): void => setUser(null);
    um.events.addUserLoaded(onLoaded);
    um.events.addUserUnloaded(onUnloaded);
    um.getUser()
      .then((u): void => setUser(u && !u.expired ? u : null))
      .catch((err: unknown): void => setError(err instanceof Error ? err.message : String(err)))
      .finally((): void => setLoading(false));
    return (): void => {
      um.events.removeUserLoaded(onLoaded);
      um.events.removeUserUnloaded(onUnloaded);
    };
  }, []);

  const login = useCallback(async (returnTo?: string): Promise<void> => {
    setError(null);
    try {
      await getUserManager().signinRedirect({ state: { returnTo: returnTo ?? currentPath() } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo contactar a Zitadel.');
    }
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    const um = getUserManager();
    try {
      await um.signoutRedirect();
    } catch {
      await um.removeUser();
      setUser(null);
    }
  }, []);

  const getAccessToken = useCallback((): string | null => (!user || user.expired ? null : user.access_token), [user]);

  // Expired or rejected token: drop it and RequireAuth asks to sign in again
  const handleUnauthorized = useCallback((): void => {
    getUserManager()
      .removeUser()
      .catch((): void => {});
    setUser(null);
  }, []);

  // Layout effect: registered before any page's useEffect fires its first request
  useLayoutEffect(() => {
    setTokenProvider(getAccessToken);
    setUnauthorizedHandler(handleUnauthorized);
  }, [getAccessToken, handleUnauthorized]);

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
    [loading, user, error, login, logout, getAccessToken, handleUnauthorized],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
