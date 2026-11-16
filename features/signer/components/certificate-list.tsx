'use client';

import { AlertCircle, Loader2, RefreshCcw, Search, ShieldCheck } from 'lucide-react';
import type { JSX } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useCertificateSearch } from '../hooks/use-certificate-search';
import type { CertificateListProps } from '../types';
import { CertificateItem } from './certificate-item';

// Certificates the agent found on this computer, with search, refresh and error states
export const CertificateList = ({ certificates, selectedCertId, onSelectCert, isListing, error, onRefresh, tall }: CertificateListProps): JSX.Element => {
  const { search, setSearch, filtered } = useCertificateSearch(certificates);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 text-sm font-semibold">
          <ShieldCheck size={16} className="text-brand" />
          Certificado Digital
        </label>
        <Button variant="ghost" size="sm" onClick={onRefresh} disabled={isListing} className="h-8 gap-1.5 text-xs">
          <RefreshCcw size={12} className={cn(isListing && 'animate-spin')} />
          Actualizar
        </Button>
      </div>

      {certificates.length > 5 && (
        <div className="relative">
          <Search className="absolute top-2.5 left-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <input type="text" placeholder="Buscar por nombre o DNI..." value={search} onChange={(e): void => setSearch(e.target.value)} className="flex h-8 w-full rounded-md border border-input bg-transparent py-1 pr-3 pl-8 text-xs ring-offset-background placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none" />
        </div>
      )}

      {isListing ? (
        <div className="flex flex-col items-center justify-center space-y-2 rounded-lg border bg-muted/30 p-8">
          <Loader2 size={24} className="animate-spin text-muted-foreground" />
          <span className="text-xs font-medium text-muted-foreground">Buscando certificados...</span>
        </div>
      ) : error ? (
        <div className="space-y-3 rounded-lg border border-destructive/20 bg-destructive/10 p-4 text-center">
          <div className="flex flex-col items-center gap-2 text-destructive">
            <AlertCircle size={24} />
            <p className="text-xs leading-tight font-semibold">{error.message}</p>
          </div>
          <Button size="sm" variant="outline" className="h-8 w-full border-destructive/20 text-xs text-destructive hover:bg-destructive/10" onClick={onRefresh}>
            Volver a probar
          </Button>
        </div>
      ) : certificates.length === 0 ? (
        <div className="space-y-3 rounded-lg border border-dashed p-8 text-center">
          <p className="text-xs text-muted-foreground">No se encontraron certificados disponibles en tu equipo.</p>
          <Button size="sm" variant="outline" className="h-8 text-xs" onClick={onRefresh}>
            Buscar de nuevo
          </Button>
        </div>
      ) : (
        <div className={cn('grid gap-2 overflow-y-auto pr-1', tall ? 'max-h-[320px]' : 'max-h-[180px]')}>{filtered.length > 0 ? filtered.map((cert) => <CertificateItem key={cert.id} cert={cert} isSelected={selectedCertId === cert.id} onSelect={onSelectCert} />) : <p className="py-4 text-center text-xs text-muted-foreground">No hay resultados para {search}</p>}</div>
      )}
    </div>
  );
};
