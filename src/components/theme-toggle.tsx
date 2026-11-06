import { Monitor, Sun, Moon, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme, type ThemePreference } from "@/hooks/use-theme";

const OPTIONS: { value: ThemePreference; icon: LucideIcon; label: string }[] = [
  { value: "system", icon: Monitor, label: "Sistema" },
  { value: "light", icon: Sun, label: "Claro" },
  { value: "dark", icon: Moon, label: "Oscuro" },
];

/** Grupo de 3 botones fijos (Sistema / Claro / Oscuro) — el activo queda resaltado. */
export function ThemeToggle() {
  const { preference, setPreference } = useTheme();

  return (
    <div className="flex items-center gap-0.5 rounded-lg bg-secondary p-1 shrink-0">
      {OPTIONS.map(({ value, icon: Icon, label }) => (
        <button
          key={value}
          onClick={() => setPreference(value)}
          title={label}
          className={cn(
            "flex items-center justify-center rounded-md p-1.5 transition-all cursor-pointer",
            preference === value
              ? "bg-background shadow-sm text-brand"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Icon size={14} />
        </button>
      ))}
    </div>
  );
}
