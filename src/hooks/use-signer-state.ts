import { useState, useMemo, useEffect } from "react";
import { getVersion } from "@tauri-apps/api/app";
import { IS_TAURI } from "@/config/env";
import type { Certificate, SignRequest } from "./agent-websocket";

const CLIENT_NAME = IS_TAURI ? "Firma GRA Desktop" : "Tramitedoc Consola Web";

export type SignerMode = "firma" | "visto_bueno";
export type SignerTab = "quick" | "advanced";

interface UseSignerStateOptions {
  mode: SignerMode;
  isUnix: boolean;
  certificates: Certificate[];
  signDocument: (req: SignRequest) => void;
  localPath: string;
  filename: string;
  ciudad?: string;
  cargo?: string;
  defaultTab?: SignerTab;
  defaultPageMode?: "all" | "first" | "last" | "list";
  logoUrl?: string;
}

export function useSignerState({
  mode,
  isUnix,
  certificates,
  signDocument,
  localPath,
  filename,
  ciudad = "Ayacucho",
  cargo = "",
  defaultTab = "quick",
  defaultPageMode = "all",
  logoUrl = "",
}: UseSignerStateOptions) {
  const [selectedCertId, setSelectedCertId] = useState("");
  const [activeTab, setActiveTab] = useState<SignerTab>(defaultTab);

  // El agente arma el campo PAdES "Ubicación" (trazabilidad técnica, formato
  // FirmaONPE) usando este nombre + versión — se pide una sola vez al montar.
  const [clientVersion, setClientVersion] = useState("");
  useEffect(() => {
    if (!IS_TAURI) {
      setClientVersion(__APP_VERSION__);
      return;
    }
    getVersion().then(setClientVersion).catch(() => {});
  }, []);

  // Advanced — campos editables solo en firma avanzada
  const [lugar, setLugar] = useState(`${ciudad}, Peru`);
  const [motivo, setMotivo] = useState("Soy el autor del documento");

  // Advanced — opciones de página / sello
  const [pageMode, setPageMode] = useState<"all" | "first" | "last" | "list">(defaultPageMode);
  const [stampPos, setStampPos] = useState({ x: 0, y: 0 });
  const [isPickingPos, setIsPickingPos] = useState(false);
  const [pdfPageCount, setPdfPageCount] = useState(0);
  const [selectedPages, setSelectedPages] = useState<number[]>([]);

  const [showPinModal, setShowPinModal] = useState(false);

  // Auto-selecciona el primer certificado válido (no expirado)
  const effectiveSelectedCertId = useMemo(() => {
    const valid = certificates.filter((c) => c.is_valid && new Date(c.not_after) >= new Date());
    const pool = valid.length > 0 ? valid : certificates;
    if (!pool.length) return "";
    if (selectedCertId && pool.some((c) => c.id === selectedCertId)) return selectedCertId;
    return pool[0].id;
  }, [certificates, selectedCertId]);

  // Un certificado del Keychain de macOS no usa PIN — el propio sistema pide
  // su propia autorización nativa (contraseña de inicio de sesión o Touch
  // ID) al momento de firmar, así que no tiene sentido mostrarle al usuario
  // un modal de PIN que el backend va a ignorar para este tipo de certificado.
  const requiresPin = useMemo(() => {
    const cert = certificates.find((c) => c.id === effectiveSelectedCertId);
    return isUnix && cert?.source !== "macos-keychain";
  }, [certificates, effectiveSelectedCertId, isUnix]);

  // ─── Request builders ──────────────────────────────────────────────────────

  function buildQuickRequest(pin?: string): SignRequest {
    return {
      action: "sign_document",
      local_path: localPath,
      filename,
      certificate_id: effectiveSelectedCertId,
      pin: requiresPin ? pin : undefined,
      cargo: "",
      ruc: "",
      motivo: "Doy V° B°",
      lugar: `${ciudad}, Peru`,
      stamp_x: 0,
      stamp_y: 0,
      visto_bueno: true,
      page_mode: "first",
      pages: [],
      logo_url: logoUrl,
      client_name: CLIENT_NAME,
      client_version: clientVersion,
    };
  }

  function buildAdvancedRequest(pin?: string): SignRequest {
    const finalPages = pageMode === "list" ? selectedPages : [];
    return {
      action: "sign_document",
      local_path: localPath,
      filename,
      certificate_id: effectiveSelectedCertId,
      pin: requiresPin ? pin : undefined,
      cargo: mode === "firma" ? cargo : "",
      ruc: "",
      motivo: mode === "visto_bueno" ? "Doy V° B°" : motivo,
      lugar,
      stamp_x: parseFloat(stampPos.x.toFixed(4)),
      stamp_y: parseFloat(stampPos.y.toFixed(4)),
      visto_bueno: mode === "visto_bueno",
      page_mode: pageMode,
      pages: finalPages,
      logo_url: logoUrl,
      client_name: CLIENT_NAME,
      client_version: clientVersion,
    };
  }

  function buildFirmaRequest(pin?: string): SignRequest {
    return {
      action: "sign_document",
      local_path: localPath,
      filename,
      certificate_id: effectiveSelectedCertId,
      pin: requiresPin ? pin : undefined,
      cargo,
      ruc: "",
      motivo,
      lugar: `${ciudad}, Peru`,
      stamp_x: 0,
      stamp_y: 0,
      visto_bueno: false,
      page_mode: "first",
      pages: [],
      logo_url: logoUrl,
      client_name: CLIENT_NAME,
      client_version: clientVersion,
    };
  }

  function executeSign(pin?: string) {
    if (!effectiveSelectedCertId) return;
    if (activeTab === "quick" && mode === "firma") {
      signDocument(buildFirmaRequest(pin));
    } else if (activeTab === "quick") {
      signDocument(buildQuickRequest(pin));
    } else {
      signDocument(buildAdvancedRequest(pin));
    }
  }

  const handleSign = () => {
    if (!effectiveSelectedCertId) return;
    if (requiresPin) {
      setShowPinModal(true);
    } else {
      executeSign();
    }
  };

  const handlePinConfirm = (pin: string) => {
    setShowPinModal(false);
    executeSign(pin);
  };

  const togglePage = (page: number) =>
    setSelectedPages((prev) =>
      prev.includes(page) ? prev.filter((p) => p !== page) : [...prev, page].sort((a, b) => a - b)
    );

  const resetState = () => {
    setSelectedCertId("");
    setActiveTab(defaultTab);
    setLugar(`${ciudad}, Peru`);
    setMotivo("Soy el autor del documento");
    setPageMode(defaultPageMode);
    setStampPos({ x: 0, y: 0 });
    setIsPickingPos(false);
    setSelectedPages([]);
    setShowPinModal(false);
  };

  return {
    activeTab, setActiveTab,
    selectedCertId, setSelectedCertId,
    effectiveSelectedCertId,
    lugar, setLugar,
    motivo, setMotivo,
    pageMode, setPageMode,
    stampPos, setStampPos,
    isPickingPos, setIsPickingPos,
    pdfPageCount, setPdfPageCount,
    selectedPages, togglePage,
    showPinModal, setShowPinModal,
    handleSign,
    handlePinConfirm,
    resetState,
  };
}
