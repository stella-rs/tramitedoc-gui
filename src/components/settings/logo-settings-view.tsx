import { useEffect } from "react";
import { open as openFileDialog } from "@tauri-apps/plugin-dialog";
import { readFile } from "@tauri-apps/plugin-fs";
import { ArrowLeft, ImageIcon, RotateCcw, Upload, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DialogHeader } from "@/components/ui/dialog";
import { ThemeToggle } from "@/components/theme-toggle";
import { useLogos, type LogoKind } from "@/hooks/use-logos";

interface LogoCardProps {
  kind: LogoKind;
  title: string;
  description: string;
  state: ReturnType<typeof useLogos>["firma"];
  onChange: (kind: LogoKind) => void;
  onReset: (kind: LogoKind) => void;
}

function LogoCard({ kind, title, description, state, onChange, onReset }: LogoCardProps) {
  return (
    <div className="flex flex-col gap-4 rounded-xl border bg-card p-6">
      <div className="space-y-1">
        <h3 className="text-sm font-bold">{title}</h3>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>

      <div className="flex h-32 items-center justify-center rounded-lg border border-dashed bg-muted/30 p-3">
        {state.loading ? (
          <div className="size-6 animate-pulse rounded bg-muted" />
        ) : state.data_url ? (
          <img src={state.data_url} alt={title} className="max-h-full max-w-full object-contain" />
        ) : (
          <div className="flex flex-col items-center gap-1 text-muted-foreground">
            <ImageIcon size={24} className="opacity-40" />
            <span className="text-[11px]">Sin logo configurado</span>
          </div>
        )}
      </div>

      {state.error && (
        <p className="flex items-center gap-1.5 text-xs text-red-500">
          <AlertCircle size={12} className="shrink-0" /> {state.error}
        </p>
      )}

      <div className="flex gap-2">
        <Button variant="outline" size="sm" className="flex-1 gap-1.5" onClick={() => onChange(kind)}>
          <Upload size={13} /> Cambiar
        </Button>
        <Button variant="ghost" size="sm" className="gap-1.5" onClick={() => onReset(kind)}>
          <RotateCcw size={13} /> Restaurar
        </Button>
      </div>
    </div>
  );
}

interface LogoSettingsViewProps {
  onBack: () => void;
}

export function LogoSettingsView({ onBack }: LogoSettingsViewProps) {
  const { firma, vistoBueno, refreshAll, save, reset } = useLogos();

  useEffect(() => {
    refreshAll();
    // Solo al montar — refreshAll es estable (useCallback) y no debe
    // volver a dispararse por sí solo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = async (kind: LogoKind) => {
    const selected = await openFileDialog({
      multiple: false,
      filters: [{ name: "Imagen (PNG)", extensions: ["png"] }],
    });
    if (!selected || Array.isArray(selected)) return;
    const bytes = await readFile(selected);
    await save(kind, bytes);
  };

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-background">
      <DialogHeader className="p-4 border-b bg-muted/20">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="size-8 shrink-0" onClick={onBack} title="Volver al inicio">
            <ArrowLeft size={16} />
          </Button>
          <div className="bg-primary/10 p-2 rounded-lg text-primary">
            <ImageIcon size={24} />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-base leading-none font-semibold">Configuración de logos</h2>
            <p className="text-xs text-muted-foreground mt-1">
              Logos que se estampan al firmar. Requiere PNG con fondo transparente.
            </p>
          </div>
          <ThemeToggle />
        </div>
      </DialogHeader>

      <div className="flex-1 min-h-0 p-6 overflow-auto">
        <div className="mx-auto grid max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
          <LogoCard
            kind="firma"
            title="Logo de firma"
            description="Aparece en el sello de firma digital normal."
            state={firma}
            onChange={handleChange}
            onReset={reset}
          />
          <LogoCard
            kind="visto_bueno"
            title="Logo de Visto Bueno"
            description="Aparece en el sello de Visto Bueno."
            state={vistoBueno}
            onChange={handleChange}
            onReset={reset}
          />
        </div>
      </div>
    </div>
  );
}
