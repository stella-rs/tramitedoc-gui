import { downloadBytes } from './bytes';
import { IS_TAURI } from './env';

// Tauri's webview ignores <a download>: desktop uses the native save dialog plus fs.writeFile
const saveWithTauri = async (bytes: Uint8Array, filename: string, extension: string): Promise<string | null> => {
  const [{ save }, { writeFile }] = await Promise.all([import('@tauri-apps/plugin-dialog'), import('@tauri-apps/plugin-fs')]);
  const path = await save({ defaultPath: filename, filters: [{ name: extension.toUpperCase(), extensions: [extension] }] });
  if (!path) return null;
  await writeFile(path, bytes);
  return path;
};

// Saves bytes as a file: native dialog on desktop (returns the path) or a browser download (`mime` for non-PDF files)
export const saveFile = async (bytes: Uint8Array, filename: string, extension = 'pdf', mime?: string): Promise<string | null> => {
  if (IS_TAURI) return saveWithTauri(bytes, filename, extension);
  downloadBytes(bytes, filename, mime);
  return filename;
};
