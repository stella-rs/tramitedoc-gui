import { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, Download, Eye, FlaskConical, Loader2, Play, ShieldAlert, Square, XCircle } from "lucide-react";
import type { ApiKey, SigningProfile, TestSignResult, TestTemplate } from "@/api";
import { useApi } from "@/api/api-context";
import { ApiErrorAlert, errorMessage } from "@/components/api-error-alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyRow, Table, Td, Th, THead, Tr } from "@/components/ui/table";
import { useApiQuery } from "@/hooks/use-api-query";
import { base64ToBytes } from "@/lib/bytes";
import { formatDateTime } from "@/lib/format";
import { saveFile } from "@/lib/save-file";
import { cn } from "@/lib/utils";
import { ApiError } from "@/api";
import { OUTDATED_API_MESSAGE } from "./slug";
import { PdfPreviewDialog, PdfThumbnail, type PreviewDoc } from "./pdf-preview";
import { buildCases, caseKey, expectedRejection, failureReason, summarize, verdict, type RunState, type TestCase } from "./test-runs";

const NO_PROFILE_LABEL = "Sin perfil";

function formatBytes(n: number): string {
  return n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;
}

/** A template's PDF as loaded for its thumbnail. */
type TemplatePdf =
  | { status: "loading" }
  | { status: "ready"; bytes: Uint8Array }
  /** `outdated`: the API has no template PDF endpoint (404), it must be restarted/updated. */
  | { status: "failed"; error: string; outdated: boolean };

function VerdictBadge({ state }: { state: RunState }) {
  const v = verdict(state);
  if (v === "running")
    return (
      <Badge variant="secondary">
        <Loader2 size={11} className="animate-spin" /> Ejecutando
      </Badge>
    );
  return v === "pass" ? (
    <Badge variant="success">
      <CheckCircle2 size={11} /> Correcta
    </Badge>
  ) : (
    <Badge variant="destructive">
      <XCircle size={11} /> Falló
    </Badge>
  );
}

/** Signer, DNI and validity of each signature in the signed PDF. */
function SignatureSummary({ result }: { result: TestSignResult }) {
  const sigs = result.validation?.signatures ?? [];
  if (sigs.length === 0) return <span className="text-muted-foreground">—</span>;
  return (
    <ul className="space-y-1">
      {sigs.map((s) => (
        <li key={s.field_name} className="text-xs leading-tight">
          <span className="font-medium">{s.name || s.field_name}</span>
          {s.dni && <span className="text-muted-foreground"> · DNI {s.dni}</span>}
          {s.is_visto_bueno && <span className="text-muted-foreground"> · V°B°</span>}
          <span className={cn("block", s.valid ? "text-success" : "text-destructive")}>
            {s.valid ? "Íntegra y válida" : s.error || "Inválida"}
            {s.valid && !s.trust_chain_verified && <span className="text-muted-foreground"> · CA de prueba (no confiable, esperado)</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}

interface SystemTestsProps {
  apiKey: ApiKey;
}

/** Signs the API's bundled test PDFs as this system, with its profiles, and checks the result. */
export function SystemTests({ apiKey }: SystemTestsProps) {
  const api = useApi();
  const templatesQuery = useApiQuery(() => api.keys.testTemplates(), []);
  const profilesQuery = useApiQuery(() => api.profiles.list(), []);
  const [selected, setSelected] = useState<(string | null)[]>([null]);
  const [runs, setRuns] = useState<Record<string, RunState>>({});
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const cancelRef = useRef(false);
  const [pdfs, setPdfs] = useState<Record<string, TemplatePdf>>({});
  const [preview, setPreview] = useState<PreviewDoc | null>(null);

  const templates = useMemo(() => templatesQuery.data?.templates ?? [], [templatesQuery.data]);

  // Each template's PDF, once, for its thumbnail and preview.
  useEffect(() => {
    let cancelled = false;
    for (const t of templates) {
      setPdfs((cur) => (cur[t.id] ? cur : { ...cur, [t.id]: { status: "loading" } }));
      api.keys
        .testTemplatePdf(t.id)
        .then((r) => !cancelled && setPdfs((cur) => ({ ...cur, [t.id]: { status: "ready", bytes: base64ToBytes(r.pdf_base64) } })))
        .catch(
          (err) =>
            !cancelled &&
            setPdfs((cur) => ({
              ...cur,
              [t.id]: { status: "failed", error: errorMessage(err), outdated: err instanceof ApiError && err.status === 404 },
            }))
        );
    }
    return () => {
      cancelled = true;
    };
  }, [api, templates]);

  const pdfError = Object.values(pdfs).find((p) => p.status === "failed");
  const previewTemplate = (t: TestTemplate) => {
    const pdf = pdfs[t.id];
    if (pdf?.status === "ready") setPreview({ title: t.name, description: t.description, filename: `${t.id}.pdf`, bytes: pdf.bytes });
  };
  const certificate = templatesQuery.data?.certificate;
  const profiles = useMemo(
    () =>
      (profilesQuery.data?.profiles ?? [])
        .filter((p) => p.key_id === apiKey.id || p.key_id === null)
        .sort((a, b) => Number(a.key_id === null) - Number(b.key_id === null) || a.name.localeCompare(b.name)),
    [profilesQuery.data, apiKey.id]
  );
  const profileName = (id: string | null) => (id === null ? NO_PROFILE_LABEL : (profiles.find((p) => p.id === id)?.name ?? id));
  const templateName = (id: string) => templates.find((t) => t.id === id)?.name ?? id;
  const busy = progress !== null;

  const toggleProfile = (id: string | null) =>
    setSelected((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));

  const runCase = async (c: TestCase) => {
    const key = caseKey(c);
    setRuns((r) => ({ ...r, [key]: { status: "running" } }));
    try {
      const result = await api.keys.testSign(apiKey.id, { template: c.template, profile_id: c.profileId });
      setRuns((r) => ({ ...r, [key]: { status: "done", result } }));
    } catch (err) {
      setRuns((r) => ({ ...r, [key]: { status: "failed", error: errorMessage(err) } }));
    }
  };

  const runAll = async (templateIds: string[]) => {
    const cases = buildCases(templateIds, selected);
    if (cases.length === 0) return;
    cancelRef.current = false;
    setProgress({ done: 0, total: cases.length });
    for (const [i, c] of cases.entries()) {
      if (cancelRef.current) break;
      await runCase(c);
      setProgress({ done: i + 1, total: cases.length });
    }
    setProgress(null);
  };

  // Results in matrix order (templates × profiles), only for cases that ran.
  const ordered = buildCases(
    templates.map((t) => t.id),
    [null, ...profiles.map((p) => p.id)]
  )
    .map((c) => ({ c, state: runs[caseKey(c)] }))
    .filter((x): x is { c: TestCase; state: RunState } => !!x.state);
  const summary = summarize(ordered.map((x) => x.state));
  const revoked = !apiKey.is_active;

  return (
    <section aria-labelledby="tests-title" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h2 id="tests-title" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
            <FlaskConical size={18} className="text-brand" /> Pruebas de firma
          </h2>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Firma las plantillas de prueba de la API como este sistema, con sus perfiles, y valida el PDF resultante. No
            usa la API key ni se registra en la auditoría.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {busy ? (
            <Button variant="outline" size="sm" className="gap-1.5" onClick={() => (cancelRef.current = true)}>
              <Square size={13} /> Detener
            </Button>
          ) : null}
          <Button
            size="sm"
            className="gap-1.5"
            disabled={busy || revoked || templates.length === 0 || selected.length === 0}
            onClick={() => runAll(templates.map((t) => t.id))}
          >
            {busy ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}
            {progress ? `Ejecutando ${progress.done}/${progress.total}` : "Ejecutar todas"}
          </Button>
        </div>
      </div>

      {templatesQuery.error instanceof ApiError && templatesQuery.error.status === 404 ? (
        <p role="alert" className="rounded-lg border border-warning/20 bg-warning/10 p-3 text-sm text-warning">
          {OUTDATED_API_MESSAGE}
        </p>
      ) : (
        <ApiErrorAlert error={templatesQuery.error ?? profilesQuery.error} />
      )}
      {pdfError?.status === "failed" &&
        (pdfError.outdated ? (
          <p role="alert" className="rounded-lg border border-warning/20 bg-warning/10 p-3 text-sm text-warning">
            {OUTDATED_API_MESSAGE} (Las vistas previas usan GET /api/admin/test-templates/&lt;id&gt;.)
          </p>
        ) : (
          <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">
            No se pudieron cargar las vistas previas: {pdfError.error}
          </p>
        ))}
      {revoked && (
        <p className="rounded-lg border border-warning/20 bg-warning/10 p-3 text-sm text-warning">
          Este sistema está revocado: no se pueden ejecutar pruebas.
        </p>
      )}

      {certificate && (
        <div className="flex items-start gap-3 rounded-lg border bg-surface p-3 text-xs">
          <ShieldAlert size={16} className="mt-0.5 shrink-0 text-warning" />
          <div className="min-w-0 space-y-0.5">
            <p className="font-medium text-foreground">Certificado de prueba (sin valor legal)</p>
            <p className="truncate text-muted-foreground" title={certificate.subject}>
              {certificate.subject}
            </p>
            <p className="text-muted-foreground">
              Emisor: {certificate.issuer} · Vence: {formatDateTime(certificate.not_after)}. La cadena no es de confianza a
              propósito: una firma correcta se muestra como «CA de prueba».
            </p>
          </div>
        </div>
      )}

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Perfiles a probar</legend>
        <div className="flex flex-wrap gap-2">
          {[null, ...profiles.map((p) => p.id)].map((id) => {
            const profile: SigningProfile | undefined = profiles.find((p) => p.id === id);
            const on = selected.includes(id);
            return (
              <button
                key={id ?? "none"}
                type="button"
                aria-pressed={on}
                disabled={busy}
                onClick={() => toggleProfile(id)}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60",
                  on ? "border-brand/40 bg-brand-soft text-brand" : "text-foreground/80 hover:bg-accent"
                )}
              >
                {on ? <CheckCircle2 size={13} /> : <span aria-hidden="true" className="size-[13px] rounded-full border" />}
                {profileName(id)}
                {profile && <span className="text-[10px] text-muted-foreground">{profile.key_id ? "propio" : "global"}</span>}
              </button>
            );
          })}
        </div>
        {profilesQuery.data && profiles.length === 0 && (
          <p className="text-xs text-muted-foreground">Este sistema no tiene perfiles propios ni hay perfiles globales.</p>
        )}
      </fieldset>

      <Table>
        <THead>
          <tr>
            <Th>Plantilla</Th>
            <Th>Páginas</Th>
            <Th>Tamaño</Th>
            <Th>Resultado</Th>
            <Th className="text-right">Acción</Th>
          </tr>
        </THead>
        <tbody>
          {templatesQuery.loading && !templatesQuery.data ? (
            <EmptyRow colSpan={5}>
              <Loader2 size={18} className="mx-auto animate-spin text-brand" />
            </EmptyRow>
          ) : templates.length === 0 ? (
            <EmptyRow colSpan={5}>La API no trae plantillas de prueba.</EmptyRow>
          ) : (
            templates.map((t: TestTemplate) => {
              const states = selected.map((p) => runs[caseKey({ template: t.id, profileId: p })]).filter((s): s is RunState => !!s);
              const s = summarize(states);
              return (
                <Tr key={t.id}>
                  <Td>
                    <div className="flex items-center gap-3">
                      <PdfThumbnail
                        label={t.name}
                        bytes={pdfs[t.id]?.status === "ready" ? (pdfs[t.id] as { bytes: Uint8Array }).bytes : null}
                        loading={!pdfs[t.id] || pdfs[t.id].status === "loading"}
                        failed={pdfs[t.id]?.status === "failed"}
                        onOpen={() => previewTemplate(t)}
                      />
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => previewTemplate(t)}
                          className="rounded-sm text-left font-medium outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                        >
                          {t.name}
                        </button>
                        <p className="text-xs text-muted-foreground">{t.description}</p>
                        {t.expect === "rejected" && (
                          <Badge variant="outline" className="mt-1">
                            Prueba negativa: debe rechazarse
                          </Badge>
                        )}
                      </div>
                    </div>
                  </Td>
                  <Td className="text-xs">{t.pages}</Td>
                  <Td className="text-xs whitespace-nowrap">{formatBytes(t.size_bytes)}</Td>
                  <Td className="text-xs whitespace-nowrap">
                    {s.total === 0 ? (
                      <span className="text-muted-foreground">Sin ejecutar</span>
                    ) : (
                      <span className="flex flex-wrap gap-1">
                        {s.passed > 0 && <Badge variant="success">{s.passed} correcta(s)</Badge>}
                        {s.failed > 0 && <Badge variant="destructive">{s.failed} con error</Badge>}
                        {s.running > 0 && <Badge variant="secondary">Ejecutando</Badge>}
                      </span>
                    )}
                  </Td>
                  <Td className="text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1.5"
                      disabled={busy || revoked || selected.length === 0}
                      onClick={() => runAll([t.id])}
                    >
                      <Play size={13} /> Ejecutar
                    </Button>
                  </Td>
                </Tr>
              );
            })
          )}
        </tbody>
      </Table>

      {ordered.length > 0 && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <h3 className="font-medium">Resultados</h3>
            <Badge variant="success">{summary.passed} correcta(s)</Badge>
            {summary.failed > 0 && <Badge variant="destructive">{summary.failed} con error</Badge>}
            <Button variant="ghost" size="sm" className="ml-auto h-7 text-xs" disabled={busy} onClick={() => setRuns({})}>
              Limpiar
            </Button>
          </div>
          <Table>
            <THead>
              <tr>
                <Th>Caso</Th>
                <Th>Estado</Th>
                <Th>Firmas</Th>
                <Th>Detalle</Th>
                <Th className="text-right">PDF</Th>
              </tr>
            </THead>
            <tbody>
              {ordered.map(({ c, state }) => {
                const result = state.status === "done" ? state.result : null;
                const reason = failureReason(state);
                const rejectedOk = expectedRejection(state);
                return (
                  <Tr key={caseKey(c)}>
                    <Td>
                      <p className="font-medium">{templateName(c.template)}</p>
                      <p className="text-xs text-muted-foreground">{profileName(c.profileId)}</p>
                    </Td>
                    <Td>
                      <VerdictBadge state={state} />
                    </Td>
                    <Td className="min-w-56">{result ? <SignatureSummary result={result} /> : <span className="text-muted-foreground">—</span>}</Td>
                    <Td className="text-xs">
                      {result && (
                        <p className="whitespace-nowrap text-muted-foreground">
                          {result.duration_ms} ms · {result.pages_stamped} pág. sellada(s)
                        </p>
                      )}
                      {reason && <p className="mt-0.5 max-w-sm text-destructive">{reason}</p>}
                      {rejectedOk && (
                        <p className="mt-0.5 max-w-sm text-muted-foreground">
                          <span className="font-medium text-success">Rechazado como se esperaba:</span> {rejectedOk}
                        </p>
                      )}
                    </Td>
                    <Td>
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-8"
                          title="Ver PDF firmado"
                          disabled={!result?.pdf_base64}
                          onClick={() =>
                            result?.pdf_base64 &&
                            setPreview({
                              title: `${templateName(c.template)} · firmado`,
                              description: profileName(c.profileId),
                              filename: result.filename || `${c.template}-firmado.pdf`,
                              bytes: base64ToBytes(result.pdf_base64),
                            })
                          }
                        >
                          <Eye size={14} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-8"
                          title="Descargar PDF firmado"
                          disabled={!result?.pdf_base64}
                          onClick={() =>
                            result?.pdf_base64 && void saveFile(base64ToBytes(result.pdf_base64), result.filename || `${c.template}-firmado.pdf`)
                          }
                        >
                          <Download size={14} />
                        </Button>
                      </div>
                    </Td>
                  </Tr>
                );
              })}
            </tbody>
          </Table>
        </div>
      )}
      <PdfPreviewDialog doc={preview} onClose={() => setPreview(null)} />
    </section>
  );
}
