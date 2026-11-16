'use client';

import { CheckCircle2, Clock, Loader2, RotateCcw, X, XCircle } from 'lucide-react';
import type { JSX } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/form';
import type { UploadRowItemProps, UploadRowStatus } from '../types';

const STATUS: Record<UploadRowStatus, { label: string; icon: JSX.Element; className: string }> = {
  pending: { label: 'Pendiente', icon: <Clock size={13} />, className: 'text-muted-foreground' },
  uploading: { label: 'Subiendo', icon: <Loader2 size={13} className="animate-spin" />, className: 'text-brand' },
  uploaded: { label: 'Subido', icon: <CheckCircle2 size={13} />, className: 'text-success' },
  error: { label: 'Error', icon: <XCircle size={13} />, className: 'text-destructive' },
};

// One file of the bulk upload: name, password override and status
export const UploadRowItem = ({ row, shared, disabled, onChange, onRemove, onRetry }: UploadRowItemProps): JSX.Element => {
  const status = STATUS[row.status];
  const locked = disabled || row.status === 'uploading' || row.status === 'uploaded';
  return (
    <li className="space-y-1.5 rounded-md border border-border p-2.5">
      <div className="flex items-center gap-2">
        <p className="min-w-0 flex-1 truncate font-mono text-[11px] text-muted-foreground" title={row.file.name}>
          {row.file.name}
        </p>
        <span className={`flex items-center gap-1 text-xs font-medium ${status.className}`}>
          {status.icon} {status.label}
        </span>
        {row.status === 'error' && (
          <Button type="button" variant="ghost" size="icon" className="size-7" title="Reintentar" onClick={(): void => onRetry(row.id)} disabled={disabled}>
            <RotateCcw size={13} />
          </Button>
        )}
        {row.status !== 'uploading' && (
          <Button type="button" variant="ghost" size="icon" className="size-7" title="Quitar de la lista" onClick={(): void => onRemove(row.id)} disabled={disabled}>
            <X size={13} />
          </Button>
        )}
      </div>
      {row.status !== 'uploaded' && (
        <div className="grid gap-2 sm:grid-cols-2">
          <Input className="h-8 text-xs" aria-label={`Nombre de ${row.file.name}`} value={row.name} disabled={locked} onChange={(e): void => onChange(row.id, { name: e.target.value })} placeholder="Nombre" />
          <Input
            className="h-8 text-xs"
            type="password"
            autoComplete="off"
            aria-label={`Contraseña de ${row.file.name}`}
            value={row.password}
            disabled={locked}
            onChange={(e): void => onChange(row.id, { password: e.target.value })}
            placeholder={shared.enabled ? 'Misma contraseña (o escriba otra)' : 'Contraseña del .pfx'}
          />
        </div>
      )}
      {row.status === 'uploaded' && <p className="text-xs">{row.name}</p>}
      {row.error && <p className="text-[11px] text-destructive">{row.error}</p>}
    </li>
  );
};
