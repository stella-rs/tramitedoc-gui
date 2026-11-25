'use client';

import { Download, Eye } from 'lucide-react';
import type { JSX, KeyboardEvent, MouseEvent } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { TestResultCardProps } from '../types';
import { TestResultThumb } from './test-result-thumb';
import { TestSignatureSummary } from './test-signature-summary';
import { TestVerdictBadge } from './test-verdict-badge';

// One test run: signed PDF thumbnail, verdict, signatures and detail; the whole card opens the signed PDF
export const TestResultCard = ({ row, onOpen, onDownload }: TestResultCardProps): JSX.Element => {
  const open = row.previewable ? onOpen : undefined;

  return (
    <article
      role={open ? 'button' : undefined}
      tabIndex={open ? 0 : undefined}
      aria-label={open ? `Ver PDF firmado: ${row.templateName}, ${row.profileName}` : undefined}
      onClick={open}
      onKeyDown={(e: KeyboardEvent<HTMLElement>): void => {
        if (!open || e.target !== e.currentTarget || (e.key !== 'Enter' && e.key !== ' ')) return;
        e.preventDefault();
        open();
      }}
      className={cn('group flex gap-3 rounded-xl border bg-background p-3 transition-colors outline-none', open && 'cursor-pointer hover:border-brand/40 hover:bg-surface focus-visible:ring-3 focus-visible:ring-ring/50', row.reason && 'border-destructive/30')}
    >
      <TestResultThumb thumb={row.thumb} label={`${row.templateName} firmado`} />
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium" title={row.templateName}>
              {row.templateName}
            </p>
            <p className="truncate text-xs text-muted-foreground">{row.profileName}</p>
          </div>
          <TestVerdictBadge state={row.state} />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="outline">Sello: {row.stampLabel}</Badge>
          {row.logoLabel && <Badge variant="outline">{row.logoLabel}</Badge>}
          {row.certificateLabel && (
            <Badge variant="outline" className="max-w-56 truncate" title={row.certificateLabel}>
              Cert.: {row.certificateLabel}
            </Badge>
          )}
          {row.result && (
            <span className="text-[11px] text-muted-foreground">
              {row.result.duration_ms} ms · {row.result.pages_stamped} pág. sellada(s)
            </span>
          )}
        </div>
        {row.result && row.result.validation && row.result.validation.signatures.length > 0 && <TestSignatureSummary result={row.result} />}
        {row.reason && <p className="text-xs text-destructive">{row.reason}</p>}
        {row.rejectedOk && (
          <p className="text-xs text-muted-foreground">
            <span className="font-medium text-success">Rechazado como se esperaba:</span> {row.rejectedOk}
          </p>
        )}
        {row.previewable && (
          <div className="flex items-center gap-1 pt-0.5">
            <span className="inline-flex items-center gap-1 text-[11px] text-brand opacity-80 group-hover:opacity-100">
              <Eye size={12} /> Ver PDF firmado
            </span>
            <Button
              variant="ghost"
              size="sm"
              className="ml-auto h-7 gap-1 px-2 text-xs"
              title="Descargar PDF firmado"
              onClick={(e: MouseEvent): void => {
                e.stopPropagation();
                onDownload();
              }}
            >
              <Download size={13} /> Descargar
            </Button>
          </div>
        )}
      </div>
    </article>
  );
};
