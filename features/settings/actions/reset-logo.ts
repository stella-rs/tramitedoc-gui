import type { ActionResult } from '@/lib/api/types';
import { tauriCommand } from '../lib/tauri-command';
import type { LogoKind } from '../types';

// reset_logo (desktop): restores the bundled default logo
export const resetLogoAction = (kind: LogoKind): Promise<ActionResult<null>> => tauriCommand<null>('reset_logo', { kind });
