// Build-time configuration (lib/env.ts)
export interface AppConfig {
  apiUrl: string;
  zitadelIssuer: string;
  zitadelClientId: string;
  zitadelProjectId: string;
}

// A file chosen with the native dialog (Tauri) or an <input type=file> (web)
export interface PickedFile {
  name: string;
  bytes: Uint8Array;
  // Disk path: only in Tauri (browsers expose no paths)
  path: string | null;
}
