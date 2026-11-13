/// <reference types="vite/client" />

/** Build-time APP__* variables, injected by vite.config.ts (whitelist). */
interface AppEnv {
  /** Base URL of tramitedoc-api, e.g. http://localhost:8000 (no trailing slash needed). */
  readonly APP__API__URL?: string;
  /** Zitadel instance (OIDC issuer), e.g. https://auth.example.gob.pe */
  readonly APP__ZITADEL__ISSUER?: string;
  /** Client ID of the Zitadel "User Agent" (PKCE) application. */
  readonly APP__ZITADEL__CLIENT_ID?: string;
  /** Zitadel project ID that holds the `admin` role. */
  readonly APP__ZITADEL__PROJECT_ID?: string;
}

declare const __APP_ENV__: AppEnv;

/** package.json version, injected by vite.config.ts. */
declare const __APP_VERSION__: string;
