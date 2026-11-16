'use client';

import type { JSX } from 'react';
import { useAuth } from '../hooks/use-auth';
import type { RequireAuthProps } from '../types';
import { AuthLoading, LoginScreen, NotAdminScreen, NotConfiguredScreen } from './auth-screens';

// Guards the admin pages: Zitadel login plus the admin role
export const RequireAuth = ({ children }: RequireAuthProps): JSX.Element => {
  const auth = useAuth();
  if (!auth.configured) return <NotConfiguredScreen />;
  if (auth.loading) return <AuthLoading />;
  if (!auth.user) return <LoginScreen onLogin={(): void => void auth.login()} error={auth.error} />;
  if (auth.isAdmin === false) return <NotAdminScreen onLogout={(): void => void auth.logout()} />;
  return <>{children}</>;
};
