import { useState, type FormEvent } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import type { CreateKeyResult } from "@/api";
import { useApi } from "@/api/api-context";
import { errorMessage } from "@/components/api-error-alert";
import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Checkbox, Field, Input } from "@/components/ui/form";
import { localInputToIso } from "@/lib/format";

interface KeyCreateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: () => void;
}

function RawKeyReveal({ result, onDone }: { result: CreateKeyResult; onDone: () => void }) {
  return (
    <>
      <DialogHeader>
        <DialogTitle>API key de «{result.name}»</DialogTitle>
        <DialogDescription>Entrégala al equipo del sistema por un canal seguro.</DialogDescription>
      </DialogHeader>
      <div className="flex items-start gap-2 rounded-lg border border-warning/30 bg-warning/10 p-3 text-xs text-warning">
        <AlertTriangle size={16} className="shrink-0" />
        <span>Esta es la única vez que se muestra. La API solo guarda su hash: si se pierde, revócala y crea otra.</span>
      </div>
      <div className="flex items-center gap-2">
        <code className="flex-1 break-all rounded-md border bg-muted/50 px-3 py-2 font-mono text-xs select-all">{result.key}</code>
        <CopyButton value={result.key} />
      </div>
      <DialogFooter>
        <Button onClick={onDone}>Ya la guardé</Button>
      </DialogFooter>
    </>
  );
}

export function KeyCreateDialog({ open, onOpenChange, onCreated }: KeyCreateDialogProps) {
  const api = useApi();
  const [name, setName] = useState("");
  const [checkDomains, setCheckDomains] = useState(true);
  const [requireSigner, setRequireSigner] = useState(false);
  const [expires, setExpires] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CreateKeyResult | null>(null);

  const reset = () => {
    setName("");
    setCheckDomains(true);
    setRequireSigner(false);
    setExpires("");
    setError(null);
    setResult(null);
  };

  const close = () => {
    onOpenChange(false);
    reset();
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError("El nombre es obligatorio.");
    setBusy(true);
    setError(null);
    try {
      const created = await api.keys.create({ name: name.trim(), check_domains: checkDomains, require_signer: requireSigner, expires_at: localInputToIso(expires) });
      setResult(created);
      onCreated();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    // While the key is shown, clicking outside doesn't close: it must be confirmed.
    <Dialog open={open} onOpenChange={(o) => (o ? onOpenChange(true) : !result && !busy && close())}>
      <DialogContent showCloseButton={!result}>
        {result ? (
          <RawKeyReveal result={result} onDone={close} />
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Nuevo sistema</DialogTitle>
              <DialogDescription>Crea la credencial (API key) con la que un sistema llama a la API de firma.</DialogDescription>
            </DialogHeader>
            <Field label="Nombre del sistema" htmlFor="key-name">
              <Input id="key-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="SGD, Numerador…" autoFocus />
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
            <Field label="Vence (opcional)" htmlFor="key-expires" hint="Vacío = no vence.">
              <Input id="key-expires" type="datetime-local" value={expires} onChange={(e) => setExpires(e.target.value)} />
            </Field>
            {error && <p className="text-xs text-destructive">{error}</p>}
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={close} disabled={busy}>
                Cancelar
              </Button>
              <Button type="submit" disabled={busy} className="gap-2">
                {busy && <Loader2 size={14} className="animate-spin" />} Crear
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
