import type { ActionResult } from '@/lib/api/types';
import { tauriCommand } from '../lib/tauri-command';
import type { LogoKind, LogoStatus } from '../types';

// get_logo_status (desktop): logo.png / logo-vb.png in the agent's assets folder
export const getLogoStatusAction = (kind: LogoKind): Promise<ActionResult<LogoStatus>> => tauriCommand<LogoStatus>('get_logo_status', { kind });
