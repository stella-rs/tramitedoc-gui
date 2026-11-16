import { UserManager, WebStorageStateStore } from "oidc-client-ts";
import { config } from "@/config/env";

export const CALLBACK_PATH = "/callback";

/** Scopes que pide la consola a Zitadel (audiencia del proyecto + sus roles). */
export function buildScopes(projectId: string): string {
  return [
    "openid",
    "profile",
    "email",
    `urn:zitadel:iam:org:project:id:${projectId}:aud`,
    "urn:zitadel:iam:org:projects:roles",
  ].join(" ");
}

let manager: UserManager | null = null;

/** UserManager de oidc-client-ts: Authorization Code + PKCE (sin client secret). */
export function getUserManager(): UserManager {
  if (!manager) {
    const origin = window.location.origin;
    manager = new UserManager({
      authority: config.zitadelIssuer,
      client_id: config.zitadelClientId,
      redirect_uri: `${origin}${CALLBACK_PATH}`,
      post_logout_redirect_uri: `${origin}/`,
      response_type: "code",
      scope: buildScopes(config.zitadelProjectId),
      // Tokens en sessionStorage: se pierden al cerrar la pestaña.
      userStore: new WebStorageStateStore({ store: window.sessionStorage }),
      automaticSilentRenew: false,
      loadUserInfo: false,
    });
  }
  return manager;
}
