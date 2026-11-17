import { FileText } from "lucide-react";

// Same reasons the SGD web offers for "Firma Digital" (configurable in its DB, so copied from its UI).
export const MOTIVO_OPTIONS = [
  "Soy el autor del documento",
  "En señal de conformidad",
  "Por encargo",
  "Doy fe",
];

export function MotivoSelect({ value, onChange }: { value: string; onChange: (val: string) => void }) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-semibold flex items-center gap-2 text-foreground/80">
        <FileText size={14} className="text-brand" /> Motivo de la firma
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex w-full h-9 rounded-md border border-input bg-transparent px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      >
        {MOTIVO_OPTIONS.map((motivo) => (
          <option key={motivo} value={motivo}>
            {motivo}
          </option>
        ))}
      </select>
    </div>
  );
}
