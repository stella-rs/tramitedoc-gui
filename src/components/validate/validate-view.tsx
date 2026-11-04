import { useEffect, useState } from "react";
import { open as openFileDialog } from "@tauri-apps/plugin-dialog";
import {
  ArrowLeft,
  FileSearch,
  FolderOpen,
  Loader2,
  AlertCircle,
  ShieldCheck,
  ShieldX,
  ShieldQuestion,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DialogHeader } from "@/components/ui/dialog";
import { ThemeToggle } from "@/components/theme-toggle";
import { AgentStatusBadge } from "@/components/agent-status-badge";
import { useAgentWebSocket } from "@/hooks/agent-websocket";
import type { ValidatedSignature } from "@/hooks/agent-websocket";

/** Nombre del archivo, sin ruta ni separador — funciona con rutas Unix o Windows. */
function basename(path: string): string {
  return path.split(/[\\/]/).pop() ?? path;
}

function formatPdfDate(raw: string): string {
  // Formato PDF: D:YYYYMMDDHHmmss(+/-HH'mm') — ya sin el prefijo "D:" (el
  // agente lo recorta), pero conserva el resto tal cual.
  const m = raw.match(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/);
  if (!m) return raw || "—";
  const [, year, month, day, hour, minute] = m;
  return `${day}/${month}/${year} ${hour}:${minute}`;
}

function SignatureCard({ sig }: { sig: ValidatedSignature }) {
  const Icon = sig.valid ? ShieldCheck : sig.trust_chain_verified === false && sig.structural_valid ? ShieldQuestion : ShieldX;
  const tone = sig.valid ? "text-green-600 bg-green-100" : "text-red-600 bg-red-100";

  return (
    <div className="flex flex-col gap-2 rounded-lg border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className={`rounded-full p-2 shrink-0 ${tone}`}>
            <Icon size={18} />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold truncate">{sig.name || "Firmante desconocido"}</p>
            {sig.dni && <p className="text-xs text-muted-foreground">DNI: {sig.dni}</p>}
          </div>
        </div>
        <Badge variant={sig.valid ? "default" : "destructive"} className="shrink-0">
          {sig.valid ? "Válida" : "Inválida"}
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-muted-foreground pl-11">
        <span>Fecha: {formatPdfDate(sig.date)}</span>
        <span>{sig.is_visto_bueno ? "Tipo: Visto Bueno" : "Tipo: Firma"}</span>
        {sig.reason && <span className="col-span-2 truncate">Motivo: {sig.reason}</span>}
        {sig.location && <span className="col-span-2 truncate">Lugar: {sig.location}</span>}
        {!sig.valid && sig.error && (
          <span className="col-span-2 text-red-500">{sig.error}</span>
        )}
        {sig.valid && !sig.trust_chain_verified && (
          <span className="col-span-2 text-amber-600">
            Documento íntegro, pero no se pudo verificar la cadena de confianza del certificado.
          </span>
        )}
      </div>
    </div>
  );
}

interface ValidateViewProps {
  onBack: () => void;
}

export function ValidateView({ onBack }: ValidateViewProps) {
  const { agentInfo, validateStatus, validateResponse, validateDocument, resetValidateStatus } = useAgentWebSocket();
  const isConnected = agentInfo.status === "connected";

  const [localPath, setLocalPath] = useState("");
  const [pickError, setPickError] = useState<string | null>(null);

  const filename = localPath ? basename(localPath) : "";

  useEffect(() => {
    if (localPath && isConnected) {
      validateDocument({ local_path: localPath, filename });
    }
    // Solo re-ejecutar cuando cambia el archivo elegido — `validateDocument`
    // es estable (useCallback) y no debe disparar una revalidación por sí solo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localPath, isConnected]);

  const handlePickFile = async () => {
    setPickError(null);
    try {
      const selected = await openFileDialog({
        multiple: false,
        filters: [{ name: "PDF", extensions: ["pdf"] }],
      });
      if (!selected || Array.isArray(selected)) return;
      resetValidateStatus();
      setLocalPath(selected);
    } catch (err) {
      setPickError(err instanceof Error ? err.message : "No se pudo abrir el archivo.");
    }
  };

  const signatures = validateResponse?.signatures ?? [];
  const overallValid = validateResponse?.valid ?? false;

  const renderBody = () => {
    if (!isConnected) {
      return (
        <div className="flex flex-col items-center justify-center py-10 text-center space-y-4 h-full">
          <div className="bg-red-100 p-4 rounded-full text-red-600">
            <AlertCircle size={48} />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-bold">Agente Desconectado</h3>
            <p className="text-sm text-muted-foreground max-w-xs">
              El agente de firma no está ejecutándose en tu equipo.
            </p>
          </div>
        </div>
      );
    }

    if (!localPath) {
      return (
        <div className="flex flex-col items-center justify-center py-10 text-center space-y-4 h-full text-muted-foreground">
          <FileSearch size={48} className="opacity-40" />
          <p className="text-sm">Elige un PDF para revisar sus firmas digitales.</p>
          <Button variant="outline" size="sm" className="gap-2" onClick={handlePickFile}>
            <FolderOpen size={14} /> Elegir PDF…
          </Button>
        </div>
      );
    }

    if (validateStatus === "validating") {
      return (
        <div className="flex flex-col items-center justify-center py-10 text-center space-y-4 h-full">
          <Loader2 size={48} className="animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Validando firmas…</p>
        </div>
      );
    }

    if (validateStatus === "error") {
      return (
        <div className="flex flex-col items-center justify-center py-10 text-center space-y-4 h-full">
          <div className="bg-red-100 p-4 rounded-full text-red-600">
            <AlertCircle size={48} />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-bold text-red-600">Error al validar</h3>
            <p className="text-sm text-muted-foreground max-w-xs mx-auto">
              {validateResponse?.message || "No se pudo leer el documento."}
            </p>
          </div>
        </div>
      );
    }

    if (validateStatus === "done" && signatures.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-10 text-center space-y-4 h-full text-muted-foreground">
          <ShieldQuestion size={48} className="opacity-40" />
          <p className="text-sm">Este documento no tiene firmas digitales.</p>
        </div>
      );
    }

    return (
      <div className="mx-auto flex max-w-2xl flex-col gap-4">
        <div
          className={`flex items-center gap-3 rounded-lg border p-4 ${
            overallValid ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"
          }`}
        >
          {overallValid ? (
            <ShieldCheck size={22} className="text-green-600 shrink-0" />
          ) : (
            <ShieldX size={22} className="text-red-600 shrink-0" />
          )}
          <p className={`text-sm font-medium ${overallValid ? "text-green-800" : "text-red-800"}`}>
            {overallValid
              ? "Todas las firmas del documento son válidas."
              : "El documento tiene una o más firmas inválidas."}
          </p>
        </div>

        {signatures.map((sig, i) => (
          <SignatureCard key={`${sig.field_name}-${i}`} sig={sig} />
        ))}
      </div>
    );
  };

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-background">
      <DialogHeader className="p-4 border-b bg-muted/20">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="size-8 shrink-0" onClick={onBack} title="Volver al inicio">
            <ArrowLeft size={16} />
          </Button>
          <div className="bg-primary/10 p-2 rounded-lg text-primary">
            <FileSearch size={24} />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-base leading-none font-semibold">Validar Firmas</h2>
            <p className="text-xs text-muted-foreground truncate max-w-[500px] mt-1">
              {filename || "Ningún documento seleccionado"}
            </p>
          </div>
          {localPath && (
            <Button variant="ghost" size="sm" className="gap-1.5 text-xs" onClick={handlePickFile}>
              <FolderOpen size={13} /> Cambiar PDF
            </Button>
          )}
          <AgentStatusBadge agentInfo={agentInfo} />
          <ThemeToggle />
        </div>
      </DialogHeader>

      <div className="flex-1 min-h-0 p-6 bg-background overflow-auto">
        {renderBody()}
        {pickError && <p className="text-xs text-red-500 text-center mt-4">{pickError}</p>}
      </div>
    </div>
  );
}
