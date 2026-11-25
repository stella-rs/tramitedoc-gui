'use client';

import { useCallback } from 'react';
import type { AdminSession } from '@/features/signer/types';
import { useAuth } from './use-auth';

// Whether the admin API can be called from a page without the admin gate (Firmar / Validar), and how to sign in
export const useAdminSession = (): AdminSession => {
  const auth = useAuth();
  const { login } = auth;
  const signIn = useCallback((): void => void login(window.location.pathname), [login]);
  return { available: !!auth.user && auth.isAdmin !== false, loading: auth.loading, configured: auth.configured, login: signIn };
};
