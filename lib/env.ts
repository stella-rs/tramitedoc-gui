import type { AppConfig } from './types';

// Trims a URL and drops trailing slashes
const clean = (value: string | undefined): string => (value ?? '').trim().replace(/\/+$/, '');

// APP__* build variables (next.config.ts whitelist), inlined at build time
export const config: AppConfig = {
  apiUrl: clean(process.env.APP__API__URL),
  zitadelIssuer: clean(process.env.APP__ZITADEL__ISSUER),
  zitadelClientId: (process.env.APP__ZITADEL__CLIENT_ID ?? '').trim(),
  zitadelProjectId: (process.env.APP__ZITADEL__PROJECT_ID ?? '').trim(),
};

// Built by Tauri's CLI (desktop app); fixed at build time, so server and client render the same
export const IS_TAURI: boolean = process.env.APP__TARGET === 'desktop';

// Admin pages belong to the web console; the desktop build shows them only when built with APP__API__URL
export const ADMIN_ENABLED: boolean = !IS_TAURI || config.apiUrl !== '';

// Every OIDC value needed for login is present
export const AUTH_CONFIGURED: boolean = config.apiUrl !== '' && config.zitadelIssuer !== '' && config.zitadelClientId !== '' && config.zitadelProjectId !== '';

// The local agent (sign/validate pages, its WebSocket and status) ships only with the desktop app; the web console is admin-only
export const AGENT_ENABLED: boolean = IS_TAURI;
