import { useEffect, useState } from "react";
import { open as openFileDialog } from "@tauri-apps/plugin-dialog";
import { readFile } from "@tauri-apps/plugin-fs";
import { DialogHeader, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FileCheck, AlertCircle, Settings2, Zap, CheckSquare, Loader2, FolderOpen, ArrowLeft, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAgentWebSocket } from "@/hooks/agent-websocket";
import { useSignerState, type SignerMode, type SignerTab } from "@/hooks/use-signer-state";
import { ThemeToggle } from "@/components/theme-toggle";
import { AgentStatusBadge } from "@/components/agent-status-badge";

import { CertificateList } from "./certificate-list";
import { AdvancedOptions } from "./advanced-options";
import { PDFViewer } from "./pdf-viewer";
import { SigningLoading, SigningError } from "./signing-status-views";
import { PinModal } from "./pin-modal";

const TAB_CONFIG: Record<SignerMode, { quick: { label: string; icon: typeof Zap }; advanced: { label: string } }> = {
  firma: {
    quick: { label: "Firma Rápida", icon: Zap },
    advanced: { label: "Avanzado" },
  },
  visto_bueno: {
    quick: { label: "Visto Bueno", icon: CheckSquare },
    advanced: { label: "Avanzado VB" },
  },
};

const BUTTON_LABEL: Record<SignerMode, Record<SignerTab, string>> = {
  firma: { quick: "Firmar", advanced: "Firmar (Avanzado)" },
  visto_bueno: { quick: "Dar Visto Bueno", advanced: "V°B° (Avanzado)" },
};

// Mismos motivos que ofrece el SGD web para "Firma Digital" — no hay una
// lista fija en su código (son configurables por dependencia, vía su base
// de datos), así que este set viene directo de lo que muestra su UI.
const MOTIVO_OPTIONS = [
  "Soy el autor del documento",
  "En señal de conformidad",
  "Por encargo",
  "Doy fe",
];

function MotivoSelect({ value, onChange }: { value: string; onChange: (val: string) => void }) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-semibold flex items-center gap-2 text-foreground/80">
        <FileText size={14} className="text-primary" /> Motivo de la firma
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex w-full h-9 rounded-md border border-input bg-transparent px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      >
        {MOTIVO_OPTIONS.map((motivo) => (
          <option key={motivo} value={motivo}>
            {motivo}
          </option>
        ))}
      </select>
    </div>
  );
}

function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

/** Nombre del archivo, sin ruta ni separador — funciona con rutas Unix o Windows. */
function basename(path: string): string {
  return path.split(/[\\/]/).pop() ?? path;
}

interface SignerModalProps {
  mode: SignerMode;
  onBack: () => void;
}

export function SignerModal({ mode, onBack }: SignerModalProps) {
  const {
    agentInfo,
    certificates,
    isListingCertificates,
    certError,
    signingStatus,
    signResponse,
    listCertificates,
    signDocument,
    resetSigningStatus,
  } = useAgentWebSocket();

  const isConnected = agentInfo.status === "connected";
  const isUnix = agentInfo.platform === "darwin" || agentInfo.platform === "linux";

  const [localPath, setLocalPath] = useState("");
  const [fileBytes, setFileBytes] = useState<Uint8Array | null>(null);
  const [signedBytes, setSignedBytes] = useState<Uint8Array | null>(null);
  const [pickError, setPickError] = useState<string | null>(null);
  const [accepting, setAccepting] = useState(false);

  const filename = localPath ? basename(localPath) : "";

  const state = useSignerState({
    mode,
    isUnix,
    certificates,
    signDocument,
    localPath,
    filename,
    defaultTab: "quick",
    defaultPageMode: "all",
  });

  useEffect(() => {
    if (isConnected) listCertificates();
  }, [isConnected, listCertificates]);

  useEffect(() => {
    if (signResponse?.data) {
      setSignedBytes(base64ToBytes(signResponse.data));
    }
  }, [signResponse?.data]);

  const handlePickFile = async () => {
    setPickError(null);
    try {
      const selected = await openFileDialog({
        multiple: false,
        filters: [{ name: "PDF", extensions: ["pdf"] }],
      });
      if (!selected || Array.isArray(selected)) return;
      const bytes = await readFile(selected);
      setLocalPath(selected);
      setFileBytes(bytes);
      setSignedBytes(null);
      state.resetState();
      resetSigningStatus();
    } catch (err) {
      setPickError(err instanceof Error ? err.message : "No se pudo abrir el archivo.");
    }
  };

  const handleAccept = () => {
    // No hay a quién "entregar" el documento firmado — la app de escritorio
    // no tiene un backend propio, el agente ya lo dejó guardado en disco
    // junto al original (ver handlers/signing.py, local_path). Solo cerramos
    // la vista de éxito y dejamos que el usuario elija otro documento.
    setAccepting(true);
    state.resetState();
    resetSigningStatus();
    setLocalPath("");
    setFileBytes(null);
    setSignedBytes(null);
    setAccepting(false);
  };

  const isFormValid = isConnected && !!state.effectiveSelectedCertId && !!localPath && signingStatus !== "signing";

  const tabConfig = TAB_CONFIG[mode];
  const QuickIcon = tabConfig.quick.icon;

  const TabSelector = () => (
    <div className="flex bg-muted p-1 rounded-lg shrink-0">
      {(["quick", "advanced"] as SignerTab[]).map((tab) => {
        const label = tab === "quick" ? tabConfig.quick.label : tabConfig.advanced.label;
        const Icon = tab === "quick" ? QuickIcon : Settings2;
        return (
          <button
            key={tab}
            onClick={() => state.setActiveTab(tab)}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-1.5 text-xs font-bold rounded-md transition-all",
              state.activeTab === tab
                ? "bg-background shadow-sm text-primary"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Icon size={14} /> {label}
          </button>
        );
      })}
    </div>
  );

  const renderContent = () => {
    if (!isConnected) {
      return (
        <div className="flex flex-col items-center justify-center py-10 text-center space-y-4 h-full">
          <div className="bg-red-100 p-4 rounded-full text-red-600">
            <AlertCircle size={48} />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-bold">Agente Desconectado</h3>
            <p className="text-sm text-muted-foreground max-w-xs">
              El agente de firma no está ejecutándose en tu equipo. Por favor, asegúrate de haberlo instalado e iniciado.
            </p>
          </div>
        </div>
      );
    }

    if (signingStatus === "signing")
      return <div className="h-full flex items-center justify-center"><SigningLoading /></div>;

    if (signingStatus === "error")
      return (
        <div className="h-full flex items-center justify-center">
          <SigningError message={signResponse?.message} />
        </div>
      );

    const rightColumn = state.activeTab === "quick" ? (
      <div className="lg:col-span-5 flex flex-col h-full overflow-y-auto pr-2 custom-scrollbar space-y-4">
        <TabSelector />
        <CertificateList
          tall
          certificates={certificates}
          selectedCertId={state.effectiveSelectedCertId}
          onSelectCert={state.setSelectedCertId}
          isListing={isListingCertificates}
          error={certError}
          onRefresh={listCertificates}
        />
        {mode === "firma" && <MotivoSelect value={state.motivo} onChange={state.setMotivo} />}
      </div>
    ) : (
      <div className="lg:col-span-5 flex flex-col h-full overflow-y-auto pr-2 custom-scrollbar space-y-4">
        <TabSelector />
        <CertificateList
          certificates={certificates}
          selectedCertId={state.effectiveSelectedCertId}
          onSelectCert={state.setSelectedCertId}
          isListing={isListingCertificates}
          error={certError}
          onRefresh={listCertificates}
        />
        {mode === "firma" && <MotivoSelect value={state.motivo} onChange={state.setMotivo} />}
        <AdvancedOptions
          pdfPageCount={state.pdfPageCount}
          pageMode={state.pageMode}
          onPageModeChange={state.setPageMode}
          selectedPages={state.selectedPages}
          onTogglePage={state.togglePage}
          stampPos={state.stampPos}
          onClearStamp={() => state.setStampPos({ x: 0, y: 0 })}
          isPickingPos={state.isPickingPos}
          onTogglePickingPos={() => state.setIsPickingPos((p) => !p)}
        />
      </div>
    );

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full min-h-0">
        <div className="lg:col-span-7 flex flex-col gap-2 min-h-0">
          {!localPath && (
            <Button variant="outline" size="sm" className="self-start gap-2" onClick={handlePickFile}>
              <FolderOpen size={14} /> Elegir PDF…
            </Button>
          )}
          <PDFViewer
            fileData={signedBytes ?? fileBytes}
            className="flex-1"
            isPickingPosition={state.isPickingPos}
            onPagesLoaded={state.setPdfPageCount}
            stampSize={mode === "visto_bueno" ? { w: 80, h: 80 } : { w: 110, h: 55 }}
            onPositionSelected={(x, y) => {
              state.setStampPos({ x, y });
              state.setIsPickingPos(false);
            }}
          />
          {pickError && <p className="text-xs text-red-500">{pickError}</p>}
        </div>
        {rightColumn}
      </div>
    );
  };

  const buttonLabel = BUTTON_LABEL[mode][state.activeTab];

  return (
    <>
      <div className="flex h-screen w-screen flex-col overflow-hidden bg-background">
        <DialogHeader className="p-4 border-b bg-muted/20">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" className="size-8 shrink-0" onClick={onBack} title="Volver al inicio">
              <ArrowLeft size={16} />
            </Button>
            <div className="bg-primary/10 p-2 rounded-lg text-primary">
              {mode === "visto_bueno" ? <CheckSquare size={24} /> : <FileCheck size={24} />}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-base leading-none font-semibold">
                {mode === "visto_bueno" ? "Visto Bueno" : "Firma Digital de Documento"}
              </h2>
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

        <div className="flex-1 min-h-0 p-6 bg-background overflow-auto">{renderContent()}</div>

        <DialogFooter className="p-4 border-t bg-muted/20 flex-col sm:flex-row gap-2">
          {isConnected && signingStatus !== "signing" && signingStatus !== "success" && (
            <Button onClick={state.handleSign} disabled={!isFormValid} className="gap-2 px-8 font-bold">
              <FileCheck size={16} />
              {buttonLabel}
            </Button>
          )}

          {signingStatus === "success" && (
            <Button onClick={handleAccept} disabled={accepting} className="gap-2 px-8 font-bold bg-green-600 hover:bg-green-700">
              {accepting ? <Loader2 size={16} className="animate-spin" /> : <FileCheck size={16} />}
              Firmar otro documento
            </Button>
          )}

          {signingStatus === "error" && (
            <Button onClick={resetSigningStatus} variant="secondary">
              Reintentar
            </Button>
          )}
        </DialogFooter>
      </div>

      <PinModal
        isOpen={state.showPinModal}
        onConfirm={state.handlePinConfirm}
        onCancel={() => state.setShowPinModal(false)}
      />
    </>
  );
}
