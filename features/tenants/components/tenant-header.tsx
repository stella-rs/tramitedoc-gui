'use client';

import { ArrowLeft, Building2, Pencil, RefreshCcw } from 'lucide-react';
import Link from 'next/link';
import type { JSX } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CopyButton } from '@/components/ui/copy-button';
import type { TenantHeaderProps } from '../types';

// Name, status and slug of the entity, with its actions
export const TenantHeader = ({ tenant, loading, onReload, onEdit }: TenantHeaderProps): JSX.Element => (
  <header className="space-y-4">
    <Link href="/tenant" className="inline-flex items-center gap-1 rounded-sm text-xs text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50">
      <ArrowLeft size={12} /> Entidades
    </Link>
    <div className="flex flex-col gap-4 rounded-2xl border bg-surface p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex min-w-0 items-start gap-4">
        <span className="hidden size-12 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand sm:flex">
          <Building2 size={22} />
        </span>
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="min-w-0 truncate text-2xl font-bold tracking-tight" title={tenant.name}>
              {tenant.name}
            </h1>
            <Badge variant={tenant.is_active ? 'success' : 'outline'}>{tenant.is_active ? 'Activa' : 'Desactivada'}</Badge>
          </div>
          <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span>Slug</span>
            <code className="min-w-0 truncate rounded-md border bg-background px-2 py-1 font-mono text-xs text-foreground" title={tenant.slug}>
              {tenant.slug}
            </code>
            <CopyButton value={tenant.slug} label="Copiar" />
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="ghost" size="sm" className="gap-1.5" onClick={onReload} disabled={loading} title="Volver a cargar">
          <RefreshCcw size={14} className={loading ? 'animate-spin' : undefined} /> Actualizar
        </Button>
        <Button variant="outline" size="sm" className="gap-1.5" onClick={onEdit}>
          <Pencil size={14} /> Editar
        </Button>
      </div>
    </div>
  </header>
);
