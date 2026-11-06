import { useEffect } from "react";
import { FileSearch, FolderOpen, Loader2, AlertCircle, ShieldCheck, ShieldX, ShieldQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AgentDisconnected } from "@/components/signer/agent-disconnected";
import { useAgentWebSocket } from "@/hooks/agent-websocket";
import { useAgentPdf } from "@/hooks/use-agent-pdf";
import { SignatureCard } from "./signature-card";

function Centered({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-col items-center justify-center py-10 text-center space-y-4 h-full">{children}</div>;
}

/** Validación de firmas de un PDF con el agente local (embebida en el layout). */
export function ValidateView() {
  const { agentInfo, validateStatus, validateResponse, validateDocument, resetValidateStatus } = useAgentWebSocket();
  const isConnected = agentInfo.status === "connected";
  const pdf = useAgentPdf();
  const localPath = pdf.file?.path ?? "";
  const filename = pdf.file?.name ?? "";

  useEffect(() => {
    if (localPath && isConnected) validateDocument({ local_path: localPath, filename });
    // Solo al cambiar el archivo — validateDocument es estable (useCallback).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localPath, isConnected]);

  const handlePickFile = async () => {
    resetValidateStatus();
    await pdf.pick();
  };

  const signatures = validateResponse?.signatures ?? [];
  const overallValid = validateResponse?.valid ?? false;

  const renderBody = () => {
    if (!isConnected) return <AgentDisconnected />;
    if (pdf.preparing || validateStatus === "validating") {
      return (
        <Centered>
          <Loader2 size={48} className="animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">{pdf.preparing ? "Enviando el PDF al agente…" : "Validando firmas…"}</p>
        </Centered>
      );
    }
    if (!localPath) {
      return (
        <Centered>
          <FileSearch size={48} className="opacity-40 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Elige un PDF para revisar sus firmas digitales.</p>
          <Button variant="outline" size="sm" className="gap-2" onClick={handlePickFile}>
            <FolderOpen size={14} /> Elegir PDF…
          </Button>
        </Centered>
      );
    }
    if (validateStatus === "error") {
      return (
        <Centered>
          <div className="bg-red-100 p-4 rounded-full text-red-600">
            <AlertCircle size={48} />
          </div>
          <h3 className="text-lg font-bold text-red-600">Error al validar</h3>
          <p className="text-sm text-muted-foreground max-w-xs mx-auto">
            {validateResponse?.message || "No se pudo leer el documento."}
          </p>
        </Centered>
      );
    }
    if (validateStatus === "done" && signatures.length === 0) {
      return (
        <Centered>
          <ShieldQuestion size={48} className="opacity-40 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Este documento no tiene firmas digitales.</p>
        </Centered>
      );
    }
    return (
      <div className="mx-auto flex max-w-2xl flex-col gap-4">
        <div
          className={`flex items-center gap-3 rounded-lg border p-4 ${
            overallValid
              ? "border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950/40"
              : "border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/40"
          }`}
        >
          {overallValid ? <ShieldCheck size={22} className="text-green-600 shrink-0" /> : <ShieldX size={22} className="text-red-600 shrink-0" />}
          <p className={`text-sm font-medium ${overallValid ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400"}`}>
            {overallValid ? "Todas las firmas del documento son válidas." : "El documento tiene una o más firmas inválidas."}
          </p>
        </div>
        {signatures.map((sig, i) => (
          <SignatureCard key={`${sig.field_name}-${i}`} sig={sig} />
        ))}
      </div>
    );
  };

  return (
    <div className="flex h-full min-h-0 flex-col rounded-xl border bg-card">
      <div className="flex items-center gap-3 p-4 border-b bg-muted/20 rounded-t-xl">
        <div className="bg-primary/10 p-2 rounded-lg text-primary">
          <FileSearch size={22} />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-base leading-none font-semibold">Validar Firmas</h2>
          <p className="text-xs text-muted-foreground truncate mt-1">{filename || "Ningún documento seleccionado"}</p>
        </div>
        {localPath && (
          <Button variant="ghost" size="sm" className="gap-1.5 text-xs" onClick={handlePickFile}>
            <FolderOpen size={13} /> Cambiar PDF
          </Button>
        )}
      </div>
      <div className="flex-1 min-h-0 p-6 overflow-auto">
        {renderBody()}
        {pdf.error && <p className="text-xs text-red-500 text-center mt-4">{pdf.error}</p>}
      </div>
    </div>
  );
}
