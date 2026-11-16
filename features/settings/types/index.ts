import type { ReactNode } from 'react';

// Logo of the normal signature stamp or of the Visto Bueno stamp
export type LogoKind = 'firma' | 'visto_bueno';

// As the desktop app's get_logo_status command returns it (src-tauri/src/logos.rs)
export interface LogoStatus {
  exists: boolean;
  data_url: string | null;
  path: string;
}

export interface LogoState extends LogoStatus {
  loading: boolean;
  error: string | null;
}

export interface UseLogosResult {
  firma: LogoState;
  vistoBueno: LogoState;
  change: (kind: LogoKind) => Promise<void>;
  reset: (kind: LogoKind) => Promise<void>;
}

// One "label: value" line of the Conexiones section
export interface ConnectionRow {
  label: string;
  value: string;
}

export interface SettingsSectionProps {
  title: string;
  description?: string;
  children: ReactNode;
}

export interface SettingsRowProps {
  label: string;
  value: string;
}

export interface LogoCardProps {
  kind: LogoKind;
  title: string;
  description: string;
  state: LogoState;
  onChange: (kind: LogoKind) => void;
  onReset: (kind: LogoKind) => void;
}
