import { isTauri } from "@tauri-apps/api/core";

/** Configuration from the APP__* build variables (see .env.example). */
export interface AppConfig {
  apiUrl: string;
  zitadelIssuer: string;
  zitadelClientId: string;
  zitadelProjectId: string;
}

function clean(value: string | undefined): string {
  return (value ?? "").trim().replace(/\/+$/, "");
}

export const config: AppConfig = {
  apiUrl: clean(import.meta.env.APP__API__URL),
  zitadelIssuer: clean(import.meta.env.APP__ZITADEL__ISSUER),
  zitadelClientId: (import.meta.env.APP__ZITADEL__CLIENT_ID ?? "").trim(),
  zitadelProjectId: (import.meta.env.APP__ZITADEL__PROJECT_ID ?? "").trim(),
};

/** True when running inside the Tauri desktop shell. */
export const IS_TAURI: boolean = isTauri();

/**
 * Admin pages (login + API) are part of the web console. The desktop build
 * only shows them when it was built with APP__API__URL.
 */
export const ADMIN_ENABLED: boolean = !IS_TAURI || config.apiUrl !== "";

/** Every OIDC value needed for login is present. */
export const AUTH_CONFIGURED: boolean =
  config.apiUrl !== "" && config.zitadelIssuer !== "" && config.zitadelClientId !== "" && config.zitadelProjectId !== "";
