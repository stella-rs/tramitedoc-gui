import { Link } from "react-router";
import { Button } from "@/components/ui/button";

export function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
      <h1 className="text-xl font-bold">Página no encontrada</h1>
      <Button asChild variant="outline" size="sm">
        <Link to="/">Volver al inicio</Link>
      </Button>
    </div>
  );
}
