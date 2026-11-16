import { UserManager, WebStorageStateStore } from 'oidc-client-ts';
import { config } from '@/lib/env';

// Zitadel redirects here (registered as http(s)://<console>/callback)
export const CALLBACK_PATH = '/callback';

// Scopes the console asks Zitadel for: project audience and its roles
export const buildScopes = (projectId: string): string => ['openid', 'profile', 'email', `urn:zitadel:iam:org:project:id:${projectId}:aud`, 'urn:zitadel:iam:org:projects:roles'].join(' ');

let manager: UserManager | null = null;

// oidc-client-ts UserManager: Authorization Code + PKCE (no client secret); browser only
export const getUserManager = (): UserManager => {
  if (!manager) {
    const origin = window.location.origin;
    manager = new UserManager({
      authority: config.zitadelIssuer,
      client_id: config.zitadelClientId,
      redirect_uri: `${origin}${CALLBACK_PATH}`,
      post_logout_redirect_uri: `${origin}/`,
      response_type: 'code',
      scope: buildScopes(config.zitadelProjectId),
      // Tokens in sessionStorage: gone when the tab closes
      userStore: new WebStorageStateStore({ store: window.sessionStorage }),
      automaticSilentRenew: false,
      loadUserInfo: false,
    });
  }
  return manager;
};
