import { useCallback, useState } from "react";
import { useAgentWebSocket } from "@/hooks/agent-websocket";
import { bytesToBase64 } from "@/lib/bytes";
import { pickPdf } from "@/lib/pick-pdf";

export interface AgentPdf {
  name: string;
  bytes: Uint8Array;
  /** Ruta que entiende el agente (`local_path`). */
  path: string;
}

/**
 * Elige un PDF y lo deja accesible para el agente: en Tauri basta la ruta del
 * diálogo nativo; en el navegador se copia al disco del agente con
 * `open_base64_doc` (que además lo abre con el visor del sistema).
 */
export function useAgentPdf() {
  const { stageDocument } = useAgentWebSocket();
  const [file, setFile] = useState<AgentPdf | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pick = useCallback(async (): Promise<AgentPdf | null> => {
    setError(null);
    try {
      const picked = await pickPdf();
      if (!picked) return null;
      let path = picked.path;
      if (!path) {
        setPreparing(true);
        path = await stageDocument(picked.name, bytesToBase64(picked.bytes));
      }
      const next = { name: picked.name, bytes: picked.bytes, path };
      setFile(next);
      return next;
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo abrir el archivo.");
      return null;
    } finally {
      setPreparing(false);
    }
  }, [stageDocument]);

  const clear = useCallback(() => {
    setFile(null);
    setError(null);
  }, []);

  return { file, preparing, error, pick, clear };
}
