import { isTauri } from "@tauri-apps/api/core";

/** Runtime configuration read from Vite env variables (see .env.example). */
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
  apiUrl: clean(import.meta.env.VITE_API_URL),
  zitadelIssuer: clean(import.meta.env.VITE_ZITADEL_ISSUER),
  zitadelClientId: (import.meta.env.VITE_ZITADEL_CLIENT_ID ?? "").trim(),
  zitadelProjectId: (import.meta.env.VITE_ZITADEL_PROJECT_ID ?? "").trim(),
};

/** True when running inside the Tauri desktop shell. */
export const IS_TAURI: boolean = isTauri();

/**
 * Admin pages (login + API) are part of the web console. The desktop build
 * only shows them when it was built with VITE_API_URL.
 */
export const ADMIN_ENABLED: boolean = !IS_TAURI || config.apiUrl !== "";

/** Every OIDC value needed for login is present. */
export const AUTH_CONFIGURED: boolean =
  config.apiUrl !== "" && config.zitadelIssuer !== "" && config.zitadelClientId !== "" && config.zitadelProjectId !== "";
