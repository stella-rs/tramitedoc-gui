/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of tramitedoc-api, e.g. http://localhost:8000 (no trailing slash needed). */
  readonly VITE_API_URL?: string;
  /** Zitadel instance (OIDC issuer), e.g. https://auth.example.gob.pe */
  readonly VITE_ZITADEL_ISSUER?: string;
  /** Client ID of the Zitadel "User Agent" (PKCE) application. */
  readonly VITE_ZITADEL_CLIENT_ID?: string;
  /** Zitadel project ID that holds the `admin` role. */
  readonly VITE_ZITADEL_PROJECT_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

/** package.json version, injected by vite.config.ts. */
declare const __APP_VERSION__: string;
