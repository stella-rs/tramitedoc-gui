'use client';

import { CheckCircle2, ListFilter, MapPin, Settings2 } from 'lucide-react';
import type { JSX } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { PAGE_MODES } from '../lib/signer-options';
import type { AdvancedOptionsProps } from '../types';

// Pages to sign and stamp position of an advanced signature
export const AdvancedOptions = ({ pdfPageCount, pageMode, onPageModeChange, selectedPages, onTogglePage, stampPos, onClearStamp, isPickingPos, onTogglePickingPos, isRestricted = false }: AdvancedOptionsProps): JSX.Element => (
  <div className="shrink-0 space-y-4 rounded-lg border border-brand/10 bg-brand-soft p-4">
    <div className="flex items-center justify-between">
      <span className="flex items-center gap-1.5 text-xs font-bold text-brand">
        <Settings2 size={14} /> Configuración de Firma
      </span>
      <Badge className="h-4 px-1.5 font-mono text-[9px]">Doc. de {pdfPageCount} pág.</Badge>
    </div>

    <div className="space-y-2">
      <label className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
        <ListFilter size={12} /> Hojas a Firmar
      </label>
      <div className="grid grid-cols-2 gap-1.5">
        {PAGE_MODES.map((mode) => {
          const isDisabled = isRestricted && mode.id !== 'first';
          return (
            <button
              key={mode.id}
              onClick={(): void => {
                if (!isDisabled) onPageModeChange(mode.id);
              }}
              disabled={isDisabled}
              title={isDisabled ? 'Solo disponible en modo primera hoja para este documento' : undefined}
              className={cn('rounded-md border px-2 py-1.5 text-[10px] font-bold transition-all', pageMode === mode.id ? 'border-brand bg-primary text-primary-foreground' : 'border-border bg-background text-muted-foreground hover:bg-accent', isDisabled && 'cursor-not-allowed bg-muted opacity-40')}
            >
              {mode.label}
            </button>
          );
        })}
      </div>

      {pageMode === 'list' && pdfPageCount > 0 && (
        <div className="mt-2 space-y-2">
          <p className="text-[9px] text-muted-foreground">Selecciona las hojas a firmar:</p>
          <div className="flex flex-wrap gap-1.5">
            {Array.from({ length: pdfPageCount }, (_, i) => i + 1).map((page) => (
              <button key={page} onClick={(): void => onTogglePage(page)} className={cn('h-7 w-7 rounded border text-[10px] font-bold transition-all', selectedPages.includes(page) ? 'border-brand bg-primary text-primary-foreground shadow-sm' : 'border-border bg-background text-muted-foreground hover:bg-accent')}>
                {page}
              </button>
            ))}
          </div>
          {selectedPages.length > 0 && (
            <p className="text-[9px] font-medium text-brand">
              {selectedPages.length} hoja{selectedPages.length > 1 ? 's' : ''} seleccionada
              {selectedPages.length > 1 ? 's' : ''}: {selectedPages.join(', ')}
            </p>
          )}
        </div>
      )}
    </div>

    <div className="space-y-2 border-t border-brand/10 pt-1">
      <div className="flex items-center justify-between">
        <label className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase">Ubicación de Firma</label>
        {stampPos.x > 0 && (
          <Badge className="h-4 border-brand/20 bg-background px-1 font-mono text-[9px] text-brand">
            ({(stampPos.x * 100).toFixed(1)}%, {(stampPos.y * 100).toFixed(1)}%)
          </Badge>
        )}
      </div>

      <Button variant={isPickingPos ? 'default' : 'outline'} size="sm" className={cn('h-8 w-full gap-2 text-xs', isPickingPos && 'animate-pulse')} onClick={onTogglePickingPos} disabled={isRestricted} title={isRestricted ? 'Ubicación predefinida para este documento' : undefined}>
        <MapPin size={14} />
        {isPickingPos ? 'Haz clic sobre el PDF...' : 'Elegir ubicación en el PDF'}
      </Button>

      {stampPos.x > 0 && (
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 rounded border bg-background p-2 text-[10px] text-muted-foreground">
            <CheckCircle2 size={12} className="text-success" />
            <span>Posición fijada — se aplicará en las hojas seleccionadas</span>
            <button onClick={onClearStamp} className="ml-auto shrink-0 text-brand hover:underline">
              Limpiar
            </button>
          </div>
        </div>
      )}
    </div>
  </div>
);
