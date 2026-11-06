import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import type { ApiKey, ProfileInput, SigningProfile } from "@/api";
import { useApi } from "@/api/api-context";
import { errorMessage } from "@/components/api-error-alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FirmaPeruPanel } from "./firma-peru-panel";
import { PositionEditor } from "./position-editor";
import { ProfileFields } from "./profile-fields";
import { emptyProfile, normalizeProfile, validateProfile, type ProfileErrors } from "./profile-validation";
import { A4, type Size } from "./stamp-math";

/** `profile` = editar; `{ keyId }` = crear (con el sistema preseleccionado). */
export type EditorTarget = { profile: SigningProfile } | { keyId: string | null } | null;

interface ProfileEditorDialogProps {
  target: EditorTarget;
  keys: ApiKey[];
  onClose: () => void;
  onSaved: () => void;
}

function toInput(p: SigningProfile): ProfileInput {
  const { id: _id, created_at: _c, updated_at: _u, ...input } = p;
  return input;
}

export function ProfileEditorDialog({ target, keys, onClose, onSaved }: ProfileEditorDialogProps) {
  const api = useApi();
  const [form, setForm] = useState<ProfileInput>(emptyProfile(null));
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState<{ size: Size; count: number }>({ size: A4, count: 0 });
  const editing = target && "profile" in target ? target.profile : null;

  useEffect(() => {
    if (!target) return;
    setForm("profile" in target ? toInput(target.profile) : emptyProfile(target.keyId));
    setErrors({});
    setError(null);
  }, [target]);

  const patch = (p: Partial<ProfileInput>) => setForm((f) => ({ ...f, ...p }));
  const onPageSize = useCallback((size: Size, count: number) => setPage({ size, count }), []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const found = validateProfile(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return setError("Revisa los campos marcados.");
    setBusy(true);
    setError(null);
    try {
      const body = normalizeProfile(form);
      if (editing) await api.profiles.update(editing.id, body);
      else await api.profiles.create(body);
      onSaved();
      onClose();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={!!target} onOpenChange={(o) => !o && !busy && onClose()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto custom-scrollbar sm:max-w-6xl">
        <form onSubmit={submit} className="space-y-5">
          <DialogHeader>
            <DialogTitle>{editing ? `Editar perfil «${editing.name}»` : "Nuevo perfil de firma"}</DialogTitle>
            <DialogDescription>
              Parámetros que la API aplica cuando un sistema firma con <code>profile_id</code>; lo que venga en la
              petición tiene prioridad.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="space-y-5">
              <ProfileFields value={form} onChange={patch} errors={errors} keys={keys} />
              <FirmaPeruPanel profile={form} page={page.size} pageCount={page.count} />
            </div>
            <div className="space-y-2">
              <p className="text-xs font-semibold text-foreground/80">Posición del sello (positionx / positiony)</p>
              <PositionEditor
                value={{ x: form.stamp_x, y: form.stamp_y }}
                onChange={({ x, y }) => patch({ stamp_x: x, stamp_y: y })}
                vistoBueno={form.visto_bueno}
                onPageSize={onPageSize}
              />
              {(errors.stamp_x || errors.stamp_y) && <p className="text-[11px] text-red-500">{errors.stamp_x ?? errors.stamp_y}</p>}
            </div>
          </div>

          {error && <p className="text-xs text-red-500">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose} disabled={busy}>
              Cancelar
            </Button>
            <Button type="submit" disabled={busy} className="gap-2">
              {busy && <Loader2 size={14} className="animate-spin" />} {editing ? "Guardar" : "Crear perfil"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
