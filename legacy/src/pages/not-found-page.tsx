import { Link, useLocation, useNavigate } from "react-router";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

function BlueprintGrid() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 size-full text-foreground/[0.07] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_20%,transparent_100%)]"
    >
      <defs>
        <pattern id="not-found-grid" width="56" height="56" patternUnits="userSpaceOnUse">
          <path d="M56 0H0V56" fill="none" stroke="currentColor" strokeWidth="1" />
          <path d="M-4 0h8M0-4v8" stroke="currentColor" strokeWidth="1.5" className="text-brand/40" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#not-found-grid)" />
    </svg>
  );
}

export function NotFoundPage() {
  const location = useLocation();
  const navigate = useNavigate();
  // "default" = se entró directo a esta URL: no hay página anterior dentro de la consola.
  const canGoBack = location.key !== "default";

  return (
    <section
      aria-labelledby="not-found-title"
      className="relative isolate -mx-4 -my-6 flex min-h-[calc(100%+3rem)] flex-col items-center justify-center overflow-hidden px-4 py-10 text-center md:-mx-8 md:-my-8 md:min-h-[calc(100%+4rem)] md:px-8"
    >
      <BlueprintGrid />
      <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-1/2 -z-10 size-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-soft blur-3xl" />

      <p aria-hidden="true" className="bg-linear-to-r from-brand to-brand-vivid bg-clip-text text-[clamp(7rem,20vw,13rem)] leading-none font-bold tracking-tighter text-transparent select-none">
        404
      </p>

      <h1 id="not-found-title" className="mt-6 text-3xl font-semibold tracking-tight text-balance md:text-4xl">
        Esta página no existe o cambió de lugar
      </h1>
      <p className="mt-4 max-w-md text-base leading-7 text-pretty text-muted-foreground">
        Revisa el enlace o vuelve al inicio para seguir trabajando.
      </p>

      <p className="mt-6 flex max-w-full min-w-0 items-center gap-2 rounded-lg border bg-surface px-3 py-2 font-mono text-xs">
        <span className="font-semibold text-brand">GET</span>
        <span className="truncate">{location.pathname}</span>
        <span aria-hidden="true" className="text-muted-foreground">→</span>
        <span className="shrink-0 rounded bg-destructive/10 px-1.5 py-0.5 font-semibold text-destructive">404</span>
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild size="lg" className="rounded-full font-semibold">
          <Link to="/">
            <ArrowLeft aria-hidden="true" className="size-4" /> Volver al inicio
          </Link>
        </Button>
        {canGoBack && (
          <Button size="lg" variant="secondary" className="rounded-full font-semibold" onClick={() => navigate(-1)}>
            Página anterior
          </Button>
        )}
      </div>
    </section>
  );
}
