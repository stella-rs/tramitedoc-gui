import { useCallback, useState } from "react";
import { invoke } from "@tauri-apps/api/core";

export type LogoKind = "firma" | "visto_bueno";

interface LogoStatus {
  exists: boolean;
  data_url: string | null;
  path: string;
}

interface LogoState extends LogoStatus {
  loading: boolean;
  error: string | null;
}

const EMPTY_STATE: LogoState = { exists: false, data_url: null, path: "", loading: true, error: null };

/** Lee/escribe logo.png y logo-vb.png en la carpeta de assets del agente —
 * ver src-tauri/src/logos.rs, que replica get_assets_path() de config.py. */
export function useLogos() {
  const [firma, setFirma] = useState<LogoState>(EMPTY_STATE);
  const [vistoBueno, setVistoBueno] = useState<LogoState>(EMPTY_STATE);

  const setterFor = (kind: LogoKind) => (kind === "firma" ? setFirma : setVistoBueno);

  const refresh = useCallback(async (kind: LogoKind) => {
    const setState = setterFor(kind);
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const status = await invoke<LogoStatus>("get_logo_status", { kind });
      setState({ ...status, loading: false, error: null });
    } catch (err) {
      setState((prev) => ({ ...prev, loading: false, error: err instanceof Error ? err.message : String(err) }));
    }
  }, []);

  const refreshAll = useCallback(() => {
    refresh("firma");
    refresh("visto_bueno");
  }, [refresh]);

  const save = useCallback(
    async (kind: LogoKind, bytes: Uint8Array) => {
      const setState = setterFor(kind);
      setState((prev) => ({ ...prev, loading: true, error: null }));
      try {
        await invoke("save_logo", { kind, bytes: Array.from(bytes) });
        await refresh(kind);
      } catch (err) {
        setState((prev) => ({ ...prev, loading: false, error: err instanceof Error ? err.message : String(err) }));
      }
    },
    [refresh]
  );

  const reset = useCallback(
    async (kind: LogoKind) => {
      const setState = setterFor(kind);
      setState((prev) => ({ ...prev, loading: true, error: null }));
      try {
        await invoke("reset_logo", { kind });
        await refresh(kind);
      } catch (err) {
        setState((prev) => ({ ...prev, loading: false, error: err instanceof Error ? err.message : String(err) }));
      }
    },
    [refresh]
  );

  return { firma, vistoBueno, refreshAll, save, reset };
}
