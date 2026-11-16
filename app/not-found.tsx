import type { Metadata } from 'next';
import Link from 'next/link';
import type { JSX } from 'react';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = { title: 'No encontrado' };

// Unknown route (static export: out/404.html)
const NotFound = (): JSX.Element => (
  <div className="flex h-full flex-col items-center justify-center gap-4 bg-background p-6 text-center">
    <p className="text-5xl font-bold text-brand">404</p>
    <h1 className="text-lg font-semibold">Página no encontrada</h1>
    <p className="max-w-sm text-sm text-muted-foreground">La dirección no existe en la consola de Tramitedoc.</p>
    <Button asChild variant="outline" size="sm">
      <Link href="/">Volver al inicio</Link>
    </Button>
  </div>
);

export default NotFound;
