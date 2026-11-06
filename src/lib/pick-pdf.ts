import { IS_TAURI } from "@/config/env";
import { basename } from "./bytes";

export interface PickedFile {
  name: string;
  bytes: Uint8Array;
  /** Ruta en disco: solo en Tauri (en el navegador no hay acceso a rutas). */
  path: string | null;
}

async function pickWithTauri(extensions: string[], label: string): Promise<PickedFile | null> {
  const [{ open }, { readFile }] = await Promise.all([
    import("@tauri-apps/plugin-dialog"),
    import("@tauri-apps/plugin-fs"),
  ]);
  const selected = await open({ multiple: false, filters: [{ name: label, extensions }] });
  if (!selected || Array.isArray(selected)) return null;
  const bytes = await readFile(selected);
  return { name: basename(selected), bytes, path: selected };
}

function pickWithBrowser(accept: string): Promise<PickedFile | null> {
  return new Promise((resolve, reject) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = accept;
    input.addEventListener("cancel", () => resolve(null));
    input.addEventListener("change", async () => {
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
}

/** Elige un archivo con el diálogo nativo (Tauri) o un `<input type=file>` (web). */
export function pickFile(extensions: string[], label: string): Promise<PickedFile | null> {
  if (IS_TAURI) return pickWithTauri(extensions, label);
  return pickWithBrowser(extensions.map((e) => `.${e}`).join(","));
}

export const pickPdf = () => pickFile(["pdf"], "PDF");
