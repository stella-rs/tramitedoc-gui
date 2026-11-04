import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

export function SigningLoading() {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center space-y-4">
      <Loader2 size={48} className="animate-spin text-primary" />
      <div className="space-y-2">
        <h3 className="text-lg font-bold">Firmando Documento</h3>
        <p className="text-sm text-muted-foreground">
          Por favor, espera un momento mientras procesamos la firma digital...
        </p>
      </div>
    </div>
  );
}

export function SigningSuccess() {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center space-y-4">
      <div className="bg-green-100 p-4 rounded-full text-green-600">
        <CheckCircle2 size={48} />
      </div>
      <div className="space-y-2">
        <h3 className="text-lg font-bold">¡Documento Firmado!</h3>
        <p className="text-sm text-muted-foreground">El documento se ha firmado correctamente.</p>
      </div>
    </div>
  );
}

interface SigningErrorProps {
  message?: string;
}

export function SigningError({ message }: SigningErrorProps) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center space-y-4">
      <div className="bg-red-100 p-4 rounded-full text-red-600">
        <AlertCircle size={48} />
      </div>
      <div className="space-y-2">
        <h3 className="text-lg font-bold text-red-600">Error al Firmar</h3>
        <p className="text-sm text-muted-foreground max-w-xs mx-auto">
          {message || "Hubo un problema al procesar la firma digital. Por favor, intenta de nuevo."}
        </p>
      </div>
    </div>
  );
}
