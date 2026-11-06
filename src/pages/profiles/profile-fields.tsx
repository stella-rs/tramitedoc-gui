import { useEffect, useState } from "react";
import type { ApiKey, PageMode, ProfileInput, SignatureLevel } from "@/api";
import { Checkbox, Field, Input, Select } from "@/components/ui/form";
import { MOTIVO_OPTIONS } from "@/components/signer/motivo-select";
import { formatPages, parsePages, type ProfileErrors } from "./profile-validation";

const LEVELS: { value: SignatureLevel; label: string }[] = [
  { value: "B", label: "B · básica (PAdES-B-B)" },
  { value: "T", label: "T · con sello de tiempo (PAdES-B-T)" },
  { value: "LT", label: "LT · largo plazo (PAdES-B-LT)" },
];

const PAGE_MODE_LABELS: Record<PageMode, string> = {
  first: "Primera página",
  last: "Última página",
  all: "Todas las páginas",
  list: "Páginas específicas",
};

interface ProfileFieldsProps {
  value: ProfileInput;
  onChange: (patch: Partial<ProfileInput>) => void;
  errors: ProfileErrors;
  keys: ApiKey[];
}

export function ProfileFields({ value, onChange, errors, keys }: ProfileFieldsProps) {
  const [pagesText, setPagesText] = useState(formatPages(value.pages));
  const [pagesError, setPagesError] = useState<string | null>(null);

  useEffect(() => setPagesText(formatPages(value.pages)), [value.pages]);

  const commitPages = (text: string) => {
    setPagesText(text);
    try {
      onChange({ pages: parsePages(text) });
      setPagesError(null);
    } catch (err) {
      setPagesError(err instanceof Error ? err.message : String(err));
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Sistema" htmlFor="pf-key" hint="Global = disponible para todos los sistemas.">
          <Select id="pf-key" value={value.key_id ?? ""} onChange={(e) => onChange({ key_id: e.target.value || null })}>
            <option value="">Global</option>
            {keys.map((k) => (
              <option key={k.id} value={k.id} disabled={!k.is_active && k.id !== value.key_id}>
                {k.name}
                {!k.is_active ? " (revocada)" : ""}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Nombre del perfil" htmlFor="pf-name" error={errors.name}>
          <Input id="pf-name" value={value.name} onChange={(e) => onChange({ name: e.target.value })} aria-invalid={!!errors.name} />
        </Field>
      </div>

      <Checkbox
        label="Visto Bueno"
        description="Sello de V°B° (apilable, abajo a la izquierda por defecto) en vez de la firma."
        checked={value.visto_bueno}
        onChange={(e) => onChange({ visto_bueno: e.target.checked })}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Nivel de firma (signatureLevel)" htmlFor="pf-level" error={errors.signature_level}>
          <Select
            id="pf-level"
            value={value.signature_level}
            onChange={(e) => onChange({ signature_level: e.target.value as SignatureLevel })}
          >
            {LEVELS.map((l) => (
              <option key={l.value} value={l.value}>
                {l.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="TSA (webTsa)" htmlFor="pf-tsa" error={errors.tsa_url} hint={value.signature_level === "B" ? "No aplica al nivel B." : "RFC 3161."}>
          <Input
            id="pf-tsa"
            value={value.tsa_url}
            disabled={value.signature_level === "B"}
            placeholder="https://tsa.example.gob.pe/tsr"
            onChange={(e) => onChange({ tsa_url: e.target.value })}
            aria-invalid={!!errors.tsa_url}
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Field label="Motivo (signatureReason)" htmlFor="pf-reason" className="sm:col-span-3">
          <Input id="pf-reason" list="pf-reasons" value={value.reason} onChange={(e) => onChange({ reason: e.target.value })} />
          <datalist id="pf-reasons">
            {[...MOTIVO_OPTIONS, "Doy V° B°"].map((m) => (
              <option key={m} value={m} />
            ))}
          </datalist>
        </Field>
        <Field label="Cargo (role)" htmlFor="pf-cargo" className="sm:col-span-2">
          <Input id="pf-cargo" value={value.cargo} onChange={(e) => onChange({ cargo: e.target.value })} />
        </Field>
        <Field label="Lugar" htmlFor="pf-lugar">
          <Input id="pf-lugar" value={value.lugar} onChange={(e) => onChange({ lugar: e.target.value })} />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Páginas (stampPage)" htmlFor="pf-mode" error={errors.page_mode}>
          <Select id="pf-mode" value={value.page_mode} onChange={(e) => onChange({ page_mode: e.target.value as PageMode })}>
            {(Object.keys(PAGE_MODE_LABELS) as PageMode[]).map((m) => (
              <option key={m} value={m}>
                {PAGE_MODE_LABELS[m]}
              </option>
            ))}
          </Select>
        </Field>
        {value.page_mode === "list" && (
          <Field label="Lista de páginas" htmlFor="pf-pages" error={pagesError ?? errors.pages} hint="Ej.: 1, 3, 5-7">
            <Input id="pf-pages" value={pagesText} onChange={(e) => commitPages(e.target.value)} aria-invalid={!!(pagesError ?? errors.pages)} />
          </Field>
        )}
      </div>

      <Field label="Logo (imageToStamp)" htmlFor="pf-logo" error={errors.logo_url} hint="URL de un PNG. Vacío = logo configurado en el agente/servidor.">
        <Input id="pf-logo" value={value.logo_url} placeholder="https://…/logo.png" onChange={(e) => onChange({ logo_url: e.target.value })} />
      </Field>
    </div>
  );
}
