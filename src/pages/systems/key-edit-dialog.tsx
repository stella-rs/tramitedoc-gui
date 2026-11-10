import { useEffect, useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import type { ApiKey } from "@/api";
import { useApi } from "@/api/api-context";
import { errorMessage } from "@/components/api-error-alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Checkbox, Field, Input } from "@/components/ui/form";
import { isoToLocalInput, localInputToIso } from "@/lib/format";

interface KeyEditDialogProps {
  apiKey: ApiKey | null;
  onClose: () => void;
  onSaved: () => void;
}

export function KeyEditDialog({ apiKey, onClose, onSaved }: KeyEditDialogProps) {
  const api = useApi();
  const [name, setName] = useState("");
  const [checkDomains, setCheckDomains] = useState(false);
  const [requireSigner, setRequireSigner] = useState(false);
  const [expires, setExpires] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!apiKey) return;
    setName(apiKey.name);
    setCheckDomains(apiKey.check_domains);
    setRequireSigner(apiKey.require_signer ?? false);
    setExpires(isoToLocalInput(apiKey.expires_at));
    setError(null);
  }, [apiKey]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!apiKey) return;
    if (!name.trim()) return setError("El nombre es obligatorio.");
    setBusy(true);
    setError(null);
    try {
      await api.keys.update(apiKey.id, {
        name: name.trim(),
        check_domains: checkDomains,
        require_signer: requireSigner,
        expires_at: localInputToIso(expires) ?? null,
      });
      onSaved();
      onClose();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={!!apiKey} onOpenChange={(o) => !o && !busy && onClose()}>
      <DialogContent>
        <form onSubmit={submit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Editar sistema</DialogTitle>
            <DialogDescription>La API key en sí no cambia; solo sus datos.</DialogDescription>
          </DialogHeader>
          <Field label="Nombre del sistema" htmlFor="edit-name">
            <Input id="edit-name" value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Checkbox
            label="Validar dominios"
            description="Solo acepta certificados PFX descargados de los dominios permitidos de este sistema."
            checked={checkDomains}
            onChange={(e) => setCheckDomains(e.target.checked)}
          />
          <Checkbox
            label="Exige usuario de Zitadel"
            description="Toda firma debe traer el usuario (X-Signer-Token). Para sistemas que usan Zitadel; los de login propio la dejan desactivada."
            checked={requireSigner}
            onChange={(e) => setRequireSigner(e.target.checked)}
          />
          <Field label="Vence" htmlFor="edit-expires" hint="Vacío = no vence.">
            <div className="flex gap-2">
              <Input id="edit-expires" type="datetime-local" value={expires} onChange={(e) => setExpires(e.target.value)} />
              {expires && (
                <Button type="button" variant="ghost" size="sm" className="h-9" onClick={() => setExpires("")}>
                  Quitar
                </Button>
              )}
            </div>
          </Field>
          {error && <p className="text-xs text-destructive">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose} disabled={busy}>
              Cancelar
            </Button>
            <Button type="submit" disabled={busy} className="gap-2">
              {busy && <Loader2 size={14} className="animate-spin" />} Guardar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
