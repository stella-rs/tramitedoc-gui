import { ArrowLeft, SearchX } from 'lucide-react';
import Link from 'next/link';
import type { JSX } from 'react';
import { Button } from '@/components/ui/button';
import type { SystemNotFoundProps } from '../types';

export const SystemNotFound = ({ slug }: SystemNotFoundProps): JSX.Element => (
  <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center">
    <span className="rounded-full bg-brand-soft p-3 text-brand">
      <SearchX size={22} />
    </span>
    <div className="space-y-1.5">
      <h1 className="text-xl font-semibold tracking-tight">No encontramos este sistema</h1>
      <p className="text-sm text-muted-foreground">
        No hay ningún sistema con el identificador <code className="font-mono text-foreground">{slug || '—'}</code>. Puede que el enlace esté mal copiado.
      </p>
    </div>
    <Button asChild variant="outline" className="gap-1.5">
      <Link href="/tenant">
        <ArrowLeft size={14} /> Volver a Entidades
      </Link>
    </Button>
  </div>
);
