import { useState } from "react";
import { CheckSquare, FileCheck } from "lucide-react";
import { SignerView } from "@/components/signer/signer-view";
import type { SignerMode } from "@/hooks/use-signer-state";
import { cn } from "@/lib/utils";

const MODES: { value: SignerMode; label: string; icon: typeof FileCheck }[] = [
  { value: "firma", label: "Firma Digital", icon: FileCheck },
  { value: "visto_bueno", label: "Visto Bueno", icon: CheckSquare },
];

/** Prueba de firma con el agente local (web y escritorio). */
export function SignPage() {
  const [mode, setMode] = useState<SignerMode>("firma");

  return (
    <div className="flex h-full min-h-[640px] flex-col gap-4">
      <div className="flex w-fit gap-0.5 rounded-lg bg-secondary p-1">
        {MODES.map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            onClick={() => setMode(value)}
            className={cn(
              "flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-bold transition-all",
              mode === value ? "bg-background shadow-sm text-brand" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Icon size={14} /> {label}
          </button>
        ))}
      </div>
      <div className="flex-1 min-h-0">
        {/* key: un modo nuevo arranca con estado limpio */}
        <SignerView key={mode} mode={mode} />
      </div>
    </div>
  );
}
