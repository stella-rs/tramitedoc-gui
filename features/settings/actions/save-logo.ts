import type { ActionResult } from '@/lib/api/types';
import { tauriCommand } from '../lib/tauri-command';
import type { LogoKind } from '../types';

// save_logo (desktop): writes the PNG over the agent's logo
export const saveLogoAction = (kind: LogoKind, bytes: Uint8Array): Promise<ActionResult<null>> => tauriCommand<null>('save_logo', { kind, bytes: Array.from(bytes) });
