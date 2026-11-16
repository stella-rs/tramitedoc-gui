import { AlertCircle } from "lucide-react";
import { IS_TAURI } from "@/config/env";
import { WS_URL } from "@/hooks/agent-websocket/constants";

/** Estado "agente desconectado", con la pista de `allowed_origins` en el navegador. */
export function AgentDisconnected() {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center space-y-4 h-full">
      <div className="bg-destructive/10 p-4 rounded-full text-destructive">
        <AlertCircle size={48} />
      </div>
      <div className="space-y-2 max-w-md">
        <h3 className="text-lg font-bold">Agente Desconectado</h3>
        <p className="text-sm text-muted-foreground">
          No se pudo conectar con el agente de firma en <code className="font-mono">{WS_URL}</code>. Asegúrate de
          haberlo instalado e iniciado en este equipo.
        </p>
        {!IS_TAURI && (
          <p className="text-xs text-muted-foreground rounded-md border bg-muted/40 p-3 text-left">
            Si el agente ya está corriendo, es probable que rechace este origen: agrega{" "}
            <code className="font-mono text-foreground">{window.location.origin}</code> a{" "}
            <code className="font-mono text-foreground">allowed_origins</code> en la configuración del agente y
            reinícialo (el navegador no muestra el HTTP 403 del agente, solo el fallo de conexión).
          </p>
        )}
      </div>
    </div>
  );
}
