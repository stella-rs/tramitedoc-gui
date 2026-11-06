import { AlertCircle, ShieldAlert } from "lucide-react";
import { ApiError } from "@/api";
import { useAuth } from "@/auth/auth-context";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return typeof error === "string" ? error : "Error inesperado.";
}

/** Muestra un error de la API; 401 → volver a iniciar sesión, 403 → falta rol admin. */
export function ApiErrorAlert({ error, className }: { error: unknown; className?: string }) {
  const { login } = useAuth();
  if (!error) return null;

  const isApi = error instanceof ApiError;
  const forbidden = isApi && error.isForbidden;
  const unauthorized = isApi && error.isUnauthorized;

  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-400",
        className
      )}
      role="alert"
    >
      {forbidden ? <ShieldAlert size={18} className="shrink-0" /> : <AlertCircle size={18} className="shrink-0" />}
      <div className="flex-1 space-y-1">
        <p className="font-medium">
          {forbidden ? "No tienes rol admin" : unauthorized ? "Tu sesión expiró" : "Ocurrió un error"}
        </p>
        <p className="text-xs opacity-90">
          {forbidden
            ? "La API rechazó tu token: tu cuenta necesita el rol admin del proyecto en Zitadel."
            : errorMessage(error)}
        </p>
      </div>
      {unauthorized && (
        <Button size="sm" variant="outline" onClick={() => login()}>
          Iniciar sesión
        </Button>
      )}
    </div>
  );
}
