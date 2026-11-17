import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { CheckSquare, Download, FileCheck, FolderOpen, Loader2 } from "lucide-react";
import { IS_TAURI } from "@/config/env";
import { useAgentWebSocket } from "@/hooks/agent-websocket";
import { useAgentPdf } from "@/hooks/use-agent-pdf";
import { useSignerState, type SignerMode } from "@/hooks/use-signer-state";
import { base64ToBytes } from "@/lib/bytes";
import { saveFile } from "@/lib/save-file";

import { AgentDisconnected } from "./agent-disconnected";
import { CertificateList } from "./certificate-list";
import { AdvancedOptions } from "./advanced-options";
import { MotivoSelect } from "./motivo-select";
import { PDFViewer } from "./pdf-viewer";
import { PinModal } from "./pin-modal";
import { BUTTON_LABEL, SignerTabSelector } from "./signer-tab-selector";
import { SigningLoading, SigningError } from "./signing-status-views";

interface SignerViewProps {
  mode: SignerMode;
}

/** Signs (Firma / Visto Bueno) a PDF with the local agent (embedded in the layout). */
export function SignerView({ mode }: SignerViewProps) {
  const agent = useAgentWebSocket();
  const { agentInfo, certificates, signingStatus, signResponse, listCertificates, resetSigningStatus } = agent;
  const isConnected = agentInfo.status === "connected";
  const isUnix = agentInfo.platform === "darwin" || agentInfo.platform === "linux";

  const pdf = useAgentPdf();
  const [signedBytes, setSignedBytes] = useState<Uint8Array | null>(null);
  const [saveMessage, setSaveMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const localPath = pdf.file?.path ?? "";
  const filename = pdf.file?.name ?? "";

  const state = useSignerState({
    mode,
    isUnix,
    certificates,
    signDocument: agent.signDocument,
    localPath,
    filename,
    defaultTab: "quick",
    defaultPageMode: "all",
  });

  useEffect(() => {
    if (isConnected) listCertificates();
  }, [isConnected, listCertificates]);

  useEffect(() => {
    setSignedBytes(signResponse?.data ? base64ToBytes(signResponse.data) : null);
    setSaveMessage(null);
  }, [signResponse?.data]);

  const handleSave = async () => {
    if (!signedBytes) return;
    try {
      const saved = await saveFile(signedBytes, signResponse?.filename ?? `firmado-${filename}`);
      if (saved && IS_TAURI) setSaveMessage({ ok: true, text: `Guardado en ${saved}` });
    } catch (err) {
      setSaveMessage({ ok: false, text: `No se pudo guardar: ${err instanceof Error ? err.message : String(err)}` });
    }
  };

  const handlePickFile = async () => {
    const picked = await pdf.pick();
    if (!picked) return;
    setSignedBytes(null);
    state.resetState();
    resetSigningStatus();
  };

  const handleAccept = () => {
    // The agent already wrote the signed file next to the original (local_path).
    state.resetState();
    resetSigningStatus();
    pdf.clear();
    setSignedBytes(null);
  };

  const isFormValid = isConnected && !!state.effectiveSelectedCertId && !!localPath && signingStatus !== "signing";
  const certListProps = {
    certificates,
    selectedCertId: state.effectiveSelectedCertId,
    onSelectCert: state.setSelectedCertId,
    isListing: agent.isListingCertificates,
    error: agent.certError,
    onRefresh: listCertificates,
  };

  const renderContent = () => {
    if (!isConnected) return <AgentDisconnected />;
    if (signingStatus === "signing")
      return <div className="h-full flex items-center justify-center"><SigningLoading /></div>;
    if (signingStatus === "error")
      return <div className="h-full flex items-center justify-center"><SigningError message={signResponse?.message} /></div>;

    const isQuick = state.activeTab === "quick";
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full min-h-0">
        <div className="lg:col-span-7 flex flex-col gap-2 min-h-[480px]">
          {!localPath && (
            <Button variant="outline" size="sm" className="self-start gap-2" onClick={handlePickFile} disabled={pdf.preparing}>
              {pdf.preparing ? <Loader2 size={14} className="animate-spin" /> : <FolderOpen size={14} />} Elegir PDF…
            </Button>
          )}
          {!IS_TAURI && !localPath && (
            <p className="text-[11px] text-muted-foreground">
              En el navegador el agente guarda una copia del PDF en su carpeta de documentos (y la abre con el visor
              del sistema) para poder firmarla; el firmado queda al lado con el sufijo [F].
            </p>
          )}
          <PDFViewer
            fileData={signedBytes ?? pdf.file?.bytes ?? null}
            className="flex-1"
            isPickingPosition={state.isPickingPos}
            onPagesLoaded={state.setPdfPageCount}
            stampSize={mode === "visto_bueno" ? { w: 80, h: 80 } : { w: 110, h: 55 }}
            onPositionSelected={(x, y) => {
              state.setStampPos({ x, y });
              state.setIsPickingPos(false);
            }}
          />
          {pdf.error && <p className="text-xs text-destructive">{pdf.error}</p>}
        </div>
        <div className="lg:col-span-5 flex flex-col h-full overflow-y-auto pr-2 space-y-4">
          <SignerTabSelector mode={mode} activeTab={state.activeTab} onChange={state.setActiveTab} />
          <CertificateList tall={isQuick} {...certListProps} />
          {mode === "firma" && <MotivoSelect value={state.motivo} onChange={state.setMotivo} />}
          {!isQuick && (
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
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-full min-h-0 flex-col rounded-xl border bg-card">
      <div className="flex items-center gap-3 p-4 border-b bg-muted/20 rounded-t-xl">
        <div className="bg-brand-soft p-2 rounded-lg text-brand">
          {mode === "visto_bueno" ? <CheckSquare size={22} /> : <FileCheck size={22} />}
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-base leading-none font-semibold">
            {mode === "visto_bueno" ? "Visto Bueno" : "Firma Digital de Documento"}
          </h2>
          <p className="text-xs text-muted-foreground truncate mt-1">{filename || "Ningún documento seleccionado"}</p>
        </div>
        {localPath && (
          <Button variant="ghost" size="sm" className="gap-1.5 text-xs" onClick={handlePickFile} disabled={pdf.preparing}>
            <FolderOpen size={13} /> Cambiar PDF
          </Button>
        )}
      </div>

      <div className="flex-1 min-h-0 p-6 overflow-auto">{renderContent()}</div>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end p-4 border-t bg-muted/20 rounded-b-xl">
        {saveMessage && (
          <p className={`min-w-0 truncate text-xs sm:mr-auto ${saveMessage.ok ? "text-success" : "text-destructive"}`} title={saveMessage.text}>
            {saveMessage.text}
          </p>
        )}
        {isConnected && signingStatus !== "signing" && signingStatus !== "success" && (
          <Button onClick={state.handleSign} disabled={!isFormValid} className="gap-2 px-8 font-bold">
            <FileCheck size={16} />
            {BUTTON_LABEL[mode][state.activeTab]}
          </Button>
        )}
        {signingStatus === "success" && signedBytes && (
          <Button
            variant="outline"
            className="gap-2"
            onClick={handleSave}
          >
            <Download size={16} /> Descargar firmado
          </Button>
        )}
        {signingStatus === "success" && (
          <Button onClick={handleAccept} className="gap-2 px-8">
            <FileCheck size={16} /> Firmar otro documento
          </Button>
        )}
        {signingStatus === "error" && (
          <Button onClick={resetSigningStatus} variant="secondary">
            Reintentar
          </Button>
        )}
      </div>

      <PinModal isOpen={state.showPinModal} onConfirm={state.handlePinConfirm} onCancel={() => state.setShowPinModal(false)} />
    </div>
  );
}
