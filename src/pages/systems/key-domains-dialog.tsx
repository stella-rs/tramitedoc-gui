import { useState, type FormEvent } from "react";
import { Globe, Loader2, Plus, Trash2 } from "lucide-react";
import type { ApiKey } from "@/api";
import { useApi } from "@/api/api-context";
import { ApiErrorAlert, errorMessage } from "@/components/api-error-alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/form";
import { useApiQuery } from "@/hooks/use-api-query";
import { formatDateTime } from "@/lib/format";

interface KeyDomainsDialogProps {
  apiKey: ApiKey | null;
  onClose: () => void;
}

/** Dominios permitidos de una key (se aplican si check_domains está activo). */
export function KeyDomainsDialog({ apiKey, onClose }: KeyDomainsDialogProps) {
  const api = useApi();
  const detail = useApiQuery(() => (apiKey ? api.keys.get(apiKey.id) : Promise.resolve(null)), [apiKey?.id]);
  const [domain, setDomain] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const editable = !!apiKey?.is_active;

  const run = async (tag: string, action: () => Promise<unknown>) => {
    setBusy(tag);
    setError(null);
    try {
      await action();
      detail.reload();
      return true;
    } catch (err) {
      setError(errorMessage(err));
      return false;
    } finally {
      setBusy(null);
    }
  };

  const add = async (e: FormEvent) => {
    e.preventDefault();
    const value = domain.trim().toLowerCase();
    if (!apiKey || !value) return;
    if (await run("add", () => api.keys.addDomain(apiKey.id, value))) setDomain("");
  };

  const domains = detail.data?.domains ?? [];

  return (
    <Dialog open={!!apiKey} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Dominios permitidos · {apiKey?.name}</DialogTitle>
          <DialogDescription>
            {apiKey?.check_domains
              ? "La validación de dominios está activa: solo se aceptan PFX de estos dominios."
              : "La validación de dominios está desactivada para este sistema; la lista no se aplica hasta activarla."}
          </DialogDescription>
        </DialogHeader>

        {editable && (
          <form onSubmit={add} className="flex gap-2">
            <Input value={domain} onChange={(e) => setDomain(e.target.value)} placeholder="sgd.regionayacucho.gob.pe" />
            <Button type="submit" disabled={!domain.trim() || busy !== null} className="gap-1.5">
              {busy === "add" ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />} Agregar
            </Button>
          </form>
        )}
        {error && <p className="text-xs text-red-500">{error}</p>}
        <ApiErrorAlert error={detail.error} />

        <div className="max-h-72 overflow-y-auto custom-scrollbar rounded-lg border divide-y">
          {detail.loading && !detail.data ? (
            <div className="flex justify-center py-6">
              <Loader2 size={18} className="animate-spin text-primary" />
            </div>
          ) : domains.length === 0 ? (
            <p className="py-6 text-center text-xs text-muted-foreground">Sin dominios.</p>
          ) : (
            domains.map((d) => (
              <div key={d.domain} className="flex items-center gap-3 px-3 py-2">
                <Globe size={14} className="text-muted-foreground shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-mono text-sm">{d.domain}</p>
                  <p className="text-[11px] text-muted-foreground">Agregado {formatDateTime(d.created_at)}</p>
                </div>
                {editable && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 text-red-600"
                    title="Quitar dominio"
                    disabled={busy !== null}
                    onClick={() => apiKey && run(d.domain, () => api.keys.removeDomain(apiKey.id, d.domain))}
                  >
                    {busy === d.domain ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                  </Button>
                )}
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
