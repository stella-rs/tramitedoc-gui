import { IS_TAURI } from "@/config/env";
import { downloadBytes } from "./bytes";

// Tauri's webview ignores <a download>, so desktop uses the native save dialog plus fs.writeFile.
async function saveWithTauri(bytes: Uint8Array, filename: string, extension: string): Promise<string | null> {
  const [{ save }, { writeFile }] = await Promise.all([
    import("@tauri-apps/plugin-dialog"),
    import("@tauri-apps/plugin-fs"),
  ]);
  const path = await save({ defaultPath: filename, filters: [{ name: extension.toUpperCase(), extensions: [extension] }] });
  if (!path) return null;
  await writeFile(path, bytes);
  return path;
}

/** Saves bytes as a file: native dialog in Tauri (returns the path) or a browser download. */
export async function saveFile(bytes: Uint8Array, filename: string, extension = "pdf"): Promise<string | null> {
  if (IS_TAURI) return saveWithTauri(bytes, filename, extension);
  downloadBytes(bytes, filename);
  return filename;
}
