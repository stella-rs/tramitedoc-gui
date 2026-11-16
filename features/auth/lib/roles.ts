import type { Claims } from '../types';

// Zitadel role tramitedoc-api requires for /api/admin/*
export const ADMIN_ROLE = 'admin';

// Decodes a JWT payload without verifying it (the API verifies)
export const decodeJwtPayload = (token: string): Claims | null => {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
    const json = decodeURIComponent(Array.from(atob(padded), (c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0')).join(''));
    const value: unknown = JSON.parse(json);
    return value && typeof value === 'object' ? (value as Claims) : null;
  } catch {
    return null;
  }
};

// Project roles from `urn:zitadel:iam:org:project:<id>:roles` (or the generic claim); null when no roles claim exists
export const projectRoles = (claims: Claims | null | undefined, projectId: string): string[] | null => {
  if (!claims) return null;
  const keys = [`urn:zitadel:iam:org:project:${projectId}:roles`, 'urn:zitadel:iam:org:project:roles'];
  let found = false;
  const roles = new Set<string>();
  for (const key of keys) {
    const value = claims[key];
    if (value && typeof value === 'object') {
      found = true;
      Object.keys(value as object).forEach((r) => roles.add(r));
    }
  }
  return found ? [...roles] : null;
};

// Admin role: true/false when the tokens say so; null when they carry no roles (opaque access token)
export const hasAdminRole = (accessToken: string | undefined, idClaims: Claims | undefined, projectId: string): boolean | null => {
  const fromAccess = accessToken ? projectRoles(decodeJwtPayload(accessToken), projectId) : null;
  const roles = fromAccess ?? projectRoles(idClaims, projectId);
  return roles === null ? null : roles.includes(ADMIN_ROLE);
};
