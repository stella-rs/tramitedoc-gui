import type { User } from 'oidc-client-ts';
import type { ReactNode } from 'react';

// Decoded JWT / ID token claims
export type Claims = Record<string, unknown>;

export interface AuthState {
  // Issuer, client and project are configured
  configured: boolean;
  loading: boolean;
  user: User | null;
  // true/false from the token roles; null = the token carries no roles (the API decides with a 403)
  isAdmin: boolean | null;
  error: string | null;
  login: (returnTo?: string) => Promise<void>;
  logout: () => Promise<void>;
  // Current access token, or null when the user must sign in again
  getAccessToken: () => string | null;
  // Called by lib/api/client on a 401
  handleUnauthorized: () => void;
}

export interface AuthProviderProps {
  children: ReactNode;
}

export interface RequireAuthProps {
  children: ReactNode;
}

export interface AuthScreenProps {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}

export interface LoginScreenProps {
  onLogin: () => void;
  error: string | null;
}

export interface NotAdminScreenProps {
  onLogout: () => void;
  onRetry?: () => void;
}

// state.returnTo travels through the Zitadel redirect
export interface LoginRedirectState {
  returnTo?: string;
}
