import { useState, useEffect, useRef, useCallback } from "react";
import { WS_URL, RECONNECT_INTERVAL, HEALTH_CHECK_INTERVAL } from "./constants";
import type {
  AgentInfo,
  Certificate,
  SignRequest,
  SignResponse,
  ValidateDocumentRequest,
  ValidateResponse,
  AgentAction,
} from "./types";

export function useAgentConnection() {
  const [agentInfo, setAgentInfo] = useState<AgentInfo>({
    status: "connecting",
    version: null,
    platform: null,
    documents_path: null,
  });

  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [isListingCertificates, setIsListingCertificates] = useState(false);
  const [certError, setCertError] = useState<{ message: string; code?: string } | null>(null);

  const [signingStatus, setSigningStatus] = useState<"idle" | "signing" | "success" | "error">("idle");
  const [signResponse, setSignResponse] = useState<SignResponse | null>(null);

  const [validateStatus, setValidateStatus] = useState<"idle" | "validating" | "done" | "error">("idle");
  const [validateResponse, setValidateResponse] = useState<ValidateResponse | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const healthCheckTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isMountedRef = useRef(false);
  const signingStatusRef = useRef<"idle" | "signing" | "success" | "error">("idle");
  const isListingCertificatesRef = useRef(false);
  const validateStatusRef = useRef<"idle" | "validating" | "done" | "error">("idle");
  const stagingRef = useRef<{ resolve: (path: string) => void; reject: (err: Error) => void } | null>(null);

  const sendAction = useCallback((payload: AgentAction) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(payload));
    }
  }, []);

  const listCertificates = useCallback((can?: string) => {
    isListingCertificatesRef.current = true;
    setIsListingCertificates(true);
    setCertError(null);
    sendAction({ action: "list_certificates", can });
  }, [sendAction]);

  const signDocument = useCallback((request: SignRequest) => {
    signingStatusRef.current = "signing";
    setSigningStatus("signing");
    setSignResponse(null);
    sendAction(request);
  }, [sendAction]);

  const resetSigningStatus = useCallback(() => {
    signingStatusRef.current = "idle";
    setSigningStatus("idle");
    setSignResponse(null);
  }, []);

  const validateDocument = useCallback((request: Omit<ValidateDocumentRequest, "action">) => {
    validateStatusRef.current = "validating";
    setValidateStatus("validating");
    setValidateResponse(null);
    sendAction({ action: "validate_document", ...request });
  }, [sendAction]);

  const resetValidateStatus = useCallback(() => {
    validateStatusRef.current = "idle";
    setValidateStatus("idle");
    setValidateResponse(null);
  }, []);

  /** Copies a PDF to the agent's disk (open_base64_doc) and returns its local path. */
  const stageDocument = useCallback((filename: string, base64: string) => {
    return new Promise<string>((resolve, reject) => {
      if (wsRef.current?.readyState !== WebSocket.OPEN) {
        reject(new Error("El agente no está conectado."));
        return;
      }
      stagingRef.current?.reject(new Error("Reemplazado por otro archivo."));
      stagingRef.current = { resolve, reject };
      sendAction({ action: "open_base64_doc", filename, data: base64 });
    });
  }, [sendAction]);

  useEffect(() => {
    isMountedRef.current = true;

    function connect() {
      if (!isMountedRef.current) return;

      if (wsRef.current) wsRef.current.onclose = null;
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
      if (healthCheckTimerRef.current) clearInterval(healthCheckTimerRef.current);

      setAgentInfo((prev) => ({ ...prev, status: "connecting" }));

      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        ws.send(JSON.stringify({ action: "health_check" }));
        healthCheckTimerRef.current = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ action: "health_check" }));
          }
        }, HEALTH_CHECK_INTERVAL);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (!isMountedRef.current) return;

          const isStagingResponse =
            stagingRef.current &&
            (data.action === "open_base64_doc" ||
              (data.status === "error" &&
                signingStatusRef.current !== "signing" &&
                validateStatusRef.current !== "validating" &&
                !isListingCertificatesRef.current));

          if (isStagingResponse && stagingRef.current) {
            const pending = stagingRef.current;
            stagingRef.current = null;
            if (data.status === "success" && data.path) pending.resolve(data.path);
            else pending.reject(new Error(data.message ?? "El agente no pudo guardar el archivo."));
            return;
          }

          if (data.action === "health_check" || ((data.status === "ok" || data.status === "success") && data.version)) {
            setAgentInfo({
              status: "connected",
              version: data.version ?? null,
              platform: data.platform ?? null,
              documents_path: data.documents_path ?? null,
            });
          }

          const isCertResponse =
            data.action === "list_certificates" ||
            data.certificates !== undefined ||
            (isListingCertificatesRef.current && data.status === "error");

          if (isCertResponse) {
            isListingCertificatesRef.current = false;
            setIsListingCertificates(false);
            if (data.status === "success") {
              setCertificates(data.certificates || []);
              setCertError(null);
            } else {
              setCertificates([]);
              setCertError({ message: data.message ?? "Error al leer certificados", code: data.error });
            }
          }

          const isSignResponse =
            data.action === "sign_document" ||
            (signingStatusRef.current === "signing" &&
              (data.status === "success" || data.status === "error") &&
              data.certificates === undefined);

          if (isSignResponse) {
            const next = data.status === "success" ? "success" : "error";
            signingStatusRef.current = next;
            setSigningStatus(next);
            setSignResponse(data);
          }

          const isValidateResponse =
            data.action === "validate_document" ||
            (validateStatusRef.current === "validating" &&
              (data.status === "success" || data.status === "error") &&
              data.certificates === undefined &&
              data.pages_stamped === undefined);

          if (isValidateResponse) {
            const next = data.status === "success" ? "done" : "error";
            validateStatusRef.current = next;
            setValidateStatus(next);
            setValidateResponse(data);
          }
        } catch (error) {
          console.error("Error parsing WS message:", error);
        }
      };

      ws.onerror = () => {
        if (isMountedRef.current) setAgentInfo((prev) => ({ ...prev, status: "disconnected" }));
      };

      ws.onclose = () => {
        if (healthCheckTimerRef.current) clearInterval(healthCheckTimerRef.current);
        stagingRef.current?.reject(new Error("Se perdió la conexión con el agente."));
        stagingRef.current = null;
        if (isMountedRef.current) {
          setAgentInfo((prev) => ({ ...prev, status: "disconnected" }));
          reconnectTimerRef.current = setTimeout(connect, RECONNECT_INTERVAL);
        }
      };
    }

    connect();

    return () => {
      isMountedRef.current = false;
      if (wsRef.current) wsRef.current.onclose = null;
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
      if (healthCheckTimerRef.current) clearInterval(healthCheckTimerRef.current);
    };
  }, []);

  return {
    agentInfo,
    certificates,
    isListingCertificates,
    certError,
    signingStatus,
    signResponse,
    listCertificates,
    signDocument,
    resetSigningStatus,
    validateStatus,
    validateResponse,
    validateDocument,
    resetValidateStatus,
    stageDocument,
  };
}
