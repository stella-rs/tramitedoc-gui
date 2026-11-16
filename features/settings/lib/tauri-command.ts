import type { ActionResult } from '@/lib/api/types';

// Runs a desktop (Tauri) command as an action: never throws, failures as { ok: false, status: 0 }
export const tauriCommand = async <T>(command: string, args?: Record<string, unknown>): Promise<ActionResult<T>> => {
  try {
    const { invoke } = await import('@tauri-apps/api/core');
    return { ok: true, data: await invoke<T>(command, args) };
  } catch (err) {
    return { ok: false, status: 0, message: err instanceof Error ? err.message : String(err) };
  }
};
