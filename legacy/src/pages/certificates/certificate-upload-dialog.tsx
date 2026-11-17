import { useState, type FormEvent } from "react";
import { FileKey, Loader2 } from "lucide-react";
import { useApi } from "@/api/api-context";
import { errorMessage } from "@/components/api-error-alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/form";
import { bytesToBase64 } from "@/lib/bytes";
import { pickFile, type PickedFile } from "@/lib/pick-pdf";
import { parseSubjects } from "./subjects";

interface CertificateUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUploaded: () => void;
}

/** Uploads a .pfx: the API validates it (validity, trust, revocation) and stores it encrypted. */
export function CertificateUploadDialog({ open, onOpenChange, onUploaded }: CertificateUploadDialogProps) {
  const api = useApi();
  const [name, setName] = useState("");
  const [file, setFile] = useState<PickedFile | null>(null);
  const [password, setPassword] = useState("");
  const [subjects, setSubjects] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const close = () => {
    onOpenChange(false);
    setName("");
    setFile(null);
    setPassword("");
    setSubjects("");
    setError(null);
  };

  const pick = async () => {
    const picked = await pickFile(["pfx", "p12"], "Certificado PKCS#12");
    if (picked) {
      setFile(picked);
      if (!name.trim()) setName(picked.name.replace(/\.(pfx|p12)$/i, ""));
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError("El nombre es obligatorio.");
    if (!file) return setError("Elija el archivo .pfx.");
    setBusy(true);
    setError(null);
    try {
      await api.certificates.upload({
        name: name.trim(),
        pfx: bytesToBase64(file.bytes),
        password,
        allowed_subjects: parseSubjects(subjects),
      });
      onUploaded();
      close();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => (o ? onOpenChange(true) : !busy && close())}>
      <DialogContent>
        <form onSubmit={submit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Subir certificado</DialogTitle>
            <DialogDescription>
              Se guarda cifrado en la API. Solo podrá usarlo, desde un sistema con Zitadel, el usuario con el mismo DNI o los
              autorizados abajo.
            </DialogDescription>
          </DialogHeader>
          <Field label="Archivo .pfx / .p12" htmlFor="cert-file">
            <Button id="cert-file" type="button" variant="outline" className="w-full justify-start gap-2" onClick={pick}>
              <FileKey size={14} /> {file ? file.name : "Elegir archivo…"}
            </Button>
          </Field>
          <Field label="Contraseña del .pfx" htmlFor="cert-password">
            <Input id="cert-password" type="password" autoComplete="off" value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
          <Field label="Nombre" htmlFor="cert-name">
            <Input id="cert-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Firma de Juan Pérez" />
          </Field>
          <Field
            label="Otros usuarios autorizados (opcional)"
            htmlFor="cert-subjects"
            hint="ID de usuario de Zitadel (sub), uno por línea. Útil para certificados institucionales."
          >
            <textarea
              id="cert-subjects"
              rows={3}
              value={subjects}
              onChange={(e) => setSubjects(e.target.value)}
              className="w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </Field>
          {error && <p className="text-xs text-destructive">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={close} disabled={busy}>
              Cancelar
            </Button>
            <Button type="submit" disabled={busy} className="gap-2">
              {busy && <Loader2 size={14} className="animate-spin" />} Subir
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
