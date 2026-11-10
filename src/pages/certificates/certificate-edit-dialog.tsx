import { useEffect, useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import type { ServerCertificate } from "@/api";
import { useApi } from "@/api/api-context";
import { errorMessage } from "@/components/api-error-alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Checkbox, Field, Input } from "@/components/ui/form";
import { parseSubjects } from "./subjects";

interface CertificateEditDialogProps {
  certificate: ServerCertificate | null;
  onClose: () => void;
  onSaved: () => void;
}

export function CertificateEditDialog({ certificate, onClose, onSaved }: CertificateEditDialogProps) {
  const api = useApi();
  const [name, setName] = useState("");
  const [subjects, setSubjects] = useState("");
  const [active, setActive] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!certificate) return;
    setName(certificate.name);
    setSubjects(certificate.allowed_subjects.join("\n"));
    setActive(certificate.is_active);
    setError(null);
  }, [certificate]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!certificate) return;
    if (!name.trim()) return setError("El nombre es obligatorio.");
    setBusy(true);
    setError(null);
    try {
      await api.certificates.update(certificate.id, { name: name.trim(), allowed_subjects: parseSubjects(subjects), is_active: active });
      onSaved();
      onClose();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={!!certificate} onOpenChange={(o) => !o && !busy && onClose()}>
      <DialogContent>
        <form onSubmit={submit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Editar certificado</DialogTitle>
            <DialogDescription>
              {certificate?.dni ? `El usuario con DNI ${certificate.dni} siempre puede usarlo.` : "El certificado no trae DNI: solo lo usan los autorizados."}
            </DialogDescription>
          </DialogHeader>
          <Field label="Nombre" htmlFor="cert-edit-name">
            <Input id="cert-edit-name" value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="Otros usuarios autorizados" htmlFor="cert-edit-subjects" hint="ID de usuario de Zitadel (sub), uno por línea.">
            <textarea
              id="cert-edit-subjects"
              rows={3}
              value={subjects}
              onChange={(e) => setSubjects(e.target.value)}
              className="w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </Field>
          <Checkbox label="Activo" description="Desactivado, nadie puede firmar con él." checked={active} onChange={(e) => setActive(e.target.checked)} />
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
