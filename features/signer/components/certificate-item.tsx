'use client';

import type { JSX } from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { isCertificateExpired } from '../lib/sign-request';
import type { CertificateItemProps } from '../types';

// One certificate card; expired ones are shown but not selectable
export const CertificateItem = ({ cert, isSelected, onSelect }: CertificateItemProps): JSX.Element => {
  const isExpired = isCertificateExpired(cert);

  return (
    <div
      onClick={(): void => {
        if (!isExpired) onSelect(cert.id);
      }}
      title={isExpired ? 'Certificado vencido — no disponible para firmar' : cert.common_name}
      className={cn('flex w-full min-w-0 flex-col rounded-lg border p-3 transition-all', isExpired ? 'cursor-not-allowed border-border bg-muted/30 opacity-50' : isSelected ? 'cursor-pointer border-brand bg-brand-soft ring-1 ring-brand' : 'cursor-pointer bg-card hover:border-brand/50')}
    >
      <div className="mb-1 flex min-w-0 items-center justify-between gap-2">
        <span className="min-w-0 flex-1 truncate text-sm font-bold" title={cert.common_name}>
          {cert.common_name}
        </span>
        <Badge variant={isExpired ? 'destructive' : 'default'} className="h-4 shrink-0 px-1 text-[10px]">
          {isExpired ? 'Vencido' : 'Válido'}
        </Badge>
      </div>
      <div className="flex min-w-0 flex-col text-[11px] text-muted-foreground">
        <span className="w-full truncate" title={cert.issuer}>
          {cert.issuer}
        </span>
        <div className="mt-1 flex justify-between gap-2">
          <span className="shrink-0">DNI: {cert.dni}</span>
          <span className={cn('truncate', isExpired && 'font-medium text-destructive')}>Vence: {new Date(cert.not_after).toLocaleDateString()}</span>
        </div>
      </div>
    </div>
  );
};
