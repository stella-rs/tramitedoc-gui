import { useEffect, useState, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ArrowLeft, Globe, Loader2, Pencil, RefreshCcw, SearchX } from "lucide-react";
import { ApiError, type ApiKeyDetail } from "@/api";
import { useApi } from "@/api/api-context";
import { ApiErrorAlert } from "@/components/api-error-alert";
import { CopyButton } from "@/components/copy-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useApiQuery } from "@/hooks/use-api-query";
import { useBreadcrumbTitle } from "@/layout/breadcrumb-context";
import { formatDateTime } from "@/lib/format";
import { KeyDomainsDialog } from "./key-domains-dialog";
import { KeyEditDialog } from "./key-edit-dialog";
import { KeyStatusBadge } from "./key-status";
import { SystemTests } from "./system-tests";
import { OUTDATED_API_MESSAGE, systemPath } from "./slug";

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0 space-y-1">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm">{children}</dd>
    </div>
  );
}

/** Monospace identifier with its copy button. */
function Identifier({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <code className="min-w-0 truncate rounded-md border bg-surface px-2 py-1 font-mono text-xs" title={value}>
        {value}
      </code>
      <CopyButton value={value} label={label} />
    </div>
  );
}

function SystemNotFound({ slug }: { slug: string }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center">
      <span className="rounded-full bg-brand-soft p-3 text-brand">
        <SearchX size={22} />
      </span>
      <div className="space-y-1.5">
        <h1 className="text-xl font-semibold tracking-tight">No encontramos este sistema</h1>
        <p className="text-sm text-muted-foreground">
          No hay ningún sistema con el identificador <code className="font-mono text-foreground">{slug}</code>. Puede que
          el enlace esté mal copiado.
        </p>
      </div>
      <Button asChild variant="outline" className="gap-1.5">
        <Link to="/system">
          <ArrowLeft size={14} /> Volver a Sistemas
        </Link>
      </Button>
    </div>
  );
}

/** `/system/:slug`: one system's credential details and its signing tests. */
export function SystemDetailPage() {
  const { slug = "" } = useParams();
  const api = useApi();
  const query = useApiQuery<ApiKeyDetail>(() => api.keys.get(slug), [slug]);
  const [editing, setEditing] = useState(false);
  const [domainsOpen, setDomainsOpen] = useState(false);
  const key = query.data;
  const navigate = useNavigate();
  useBreadcrumbTitle(key?.name ?? null);
  // The URL is always the slug: an old link with the UUID moves to `/system/<slug>`.
  const canonical = key ? systemPath(key) : null;
  useEffect(() => {
    if (canonical && canonical !== `/system/${slug}`) navigate(canonical, { replace: true });
  }, [canonical, slug, navigate]);

  if (query.error instanceof ApiError && (query.error.status === 404 || query.error.status === 422)) {
    return <SystemNotFound slug={slug} />;
  }
  if (!key) {
    return query.error ? (
      <ApiErrorAlert error={query.error} />
    ) : (
      <div className="flex justify-center py-16">
        <Loader2 size={20} className="animate-spin text-brand" />
      </div>
    );
  }

  if (!canonical) return <p role="alert" className="rounded-lg border border-warning/20 bg-warning/10 p-3 text-sm text-warning">{OUTDATED_API_MESSAGE}</p>;

  return (
    <div className="space-y-10">
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-2">
            <Link to="/system" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
              <ArrowLeft size={12} /> Sistemas
            </Link>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="truncate text-2xl font-bold tracking-tight">{key.name}</h1>
              <KeyStatusBadge apiKey={key} />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="gap-1.5" onClick={query.reload} disabled={query.loading}>
              <RefreshCcw size={14} className={query.loading ? "animate-spin" : undefined} /> Actualizar
            </Button>
            <Button variant="outline" size="sm" className="gap-1.5" onClick={() => setDomainsOpen(true)}>
              <Globe size={14} /> Dominios
            </Button>
            <Button size="sm" className="gap-1.5" disabled={!key.is_active} onClick={() => setEditing(true)}>
              <Pencil size={14} /> Editar
            </Button>
          </div>
        </div>
        <ApiErrorAlert error={query.error} />

        <dl className="grid gap-x-8 gap-y-5 rounded-xl border bg-background p-5 sm:grid-cols-2 lg:grid-cols-3">
          <Fact label="Identificador (slug)">
            <Identifier value={key.slug} label="Copiar" />
          </Fact>
          <Fact label="ID">
            <Identifier value={key.id} label="Copiar" />
          </Fact>
          <Fact label="Firmante">
            <Badge variant={key.require_signer ? "default" : "outline"}>
              {key.require_signer ? "Exige usuario de Zitadel" : "Opcional"}
            </Badge>
          </Fact>
          <Fact label="Creada">{formatDateTime(key.created_at)}</Fact>
          <Fact label="Último uso">{formatDateTime(key.last_used_at)}</Fact>
          <Fact label="Vence">{key.expires_at ? formatDateTime(key.expires_at) : "No vence"}</Fact>
          <Fact label="Dominios de los .pfx">
            <div className="space-y-1.5">
              <Badge variant={key.check_domains ? "secondary" : "outline"}>
                {key.check_domains ? "Solo dominios permitidos" : "No se validan"}
              </Badge>
              {key.domains.length > 0 ? (
                <p className="flex flex-wrap gap-1">
                  {key.domains.map((d) => (
                    <code key={d.domain} className="rounded border bg-surface px-1.5 py-0.5 font-mono text-[11px]">
                      {d.domain}
                    </code>
                  ))}
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">Sin dominios propios.</p>
              )}
            </div>
          </Fact>
        </dl>
      </div>

      <SystemTests apiKey={key} />

      <KeyEditDialog apiKey={editing ? key : null} onClose={() => setEditing(false)} onSaved={query.reload} />
      <KeyDomainsDialog
        apiKey={domainsOpen ? key : null}
        onClose={() => {
          setDomainsOpen(false);
          query.reload();
        }}
      />
    </div>
  );
}
