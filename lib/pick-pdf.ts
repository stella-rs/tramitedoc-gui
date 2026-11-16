import { basename } from './bytes';
import { IS_TAURI } from './env';
import type { PickedFile } from './types';

// Native open dialog + fs read (Tauri); the plugins load only on desktop
const pickWithTauri = async (extensions: string[], label: string): Promise<PickedFile | null> => {
  const [{ open }, { readFile }] = await Promise.all([import('@tauri-apps/plugin-dialog'), import('@tauri-apps/plugin-fs')]);
  const selected = await open({ multiple: false, filters: [{ name: label, extensions }] });
  if (!selected || Array.isArray(selected)) return null;
  const bytes = await readFile(selected);
  return { name: basename(selected), bytes, path: selected };
};

// Hidden <input type=file>; resolves null when the user cancels
const pickWithBrowser = (accept: string): Promise<PickedFile | null> =>
  new Promise((resolve, reject): void => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.addEventListener('cancel', (): void => resolve(null));
    input.addEventListener('change', async (): Promise<void> => {
      const file = input.files?.[0];
      if (!file) return resolve(null);
      try {
        resolve({ name: file.name, bytes: new Uint8Array(await file.arrayBuffer()), path: null });
      } catch (err) {
        reject(err);
      }
    });
    input.click();
  });

// Picks a file with the native dialog (Tauri) or an <input type=file> (web)
export const pickFile = (extensions: string[], label: string): Promise<PickedFile | null> => (IS_TAURI ? pickWithTauri(extensions, label) : pickWithBrowser(extensions.map((e) => `.${e}`).join(',')));

// Browser File objects (an <input multiple> or a drop) read into memory
export const readBrowserFiles = (files: File[]): Promise<PickedFile[]> => Promise.all(files.map(async (file): Promise<PickedFile> => ({ name: file.name, bytes: new Uint8Array(await file.arrayBuffer()), path: null })));

// Native multi-select dialog + fs read (Tauri)
const pickManyWithTauri = async (extensions: string[], label: string): Promise<PickedFile[]> => {
  const [{ open }, { readFile }] = await Promise.all([import('@tauri-apps/plugin-dialog'), import('@tauri-apps/plugin-fs')]);
  const selected = await open({ multiple: true, filters: [{ name: label, extensions }] });
  if (!selected) return [];
  const paths = Array.isArray(selected) ? selected : [selected];
  return Promise.all(paths.map(async (path): Promise<PickedFile> => ({ name: basename(path), bytes: await readFile(path), path })));
};

// Hidden <input type=file multiple>; resolves [] when the user cancels
const pickManyWithBrowser = (accept: string): Promise<PickedFile[]> =>
  new Promise((resolve, reject): void => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.multiple = true;
    input.addEventListener('cancel', (): void => resolve([]));
    input.addEventListener('change', (): void => {
      readBrowserFiles([...(input.files ?? [])]).then(resolve, reject);
    });
    input.click();
  });

// Picks several files at once (native dialog in Tauri, <input multiple> on the web)
export const pickFiles = (extensions: string[], label: string): Promise<PickedFile[]> => (IS_TAURI ? pickManyWithTauri(extensions, label) : pickManyWithBrowser(extensions.map((e) => `.${e}`).join(',')));

export const pickPdf = (): Promise<PickedFile | null> => pickFile(['pdf'], 'PDF');
