'use client';

import { PDF_OPTIONS } from '@/lib/pdfjs';
import { FileUp, RotateCcw } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type JSX, type PointerEvent } from 'react';
import { Document, Page } from 'react-pdf';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/form';
import { FileDropZone } from '@/components/ui/file-drop-zone';
import { pickPdf } from '@/lib/pick-pdf';
import type { PickedFile } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useSampleTemplates } from '../hooks/use-sample-templates';
import { useStampPlacement } from '../hooks/use-stamp-placement';
import { A4 } from '../lib/stamp-math';
import type { PositionEditorProps, Size } from '../types';
import { PositionReadout } from './position-readout';

// Pointer position inside the rendered page, in pixels
const local = (e: PointerEvent<HTMLDivElement>): [number, number] => {
  const rect = e.currentTarget.getBoundingClientRect();
  return [e.clientX - rect.left, e.clientY - rect.top];
};

// Places the stamp over a sample PDF (or a blank A4) with a click or a drag; client-only (see position-editor.tsx)
export const PositionEditorCanvas = ({ value, onChange, vistoBueno, onPageSize, initialTemplate }: PositionEditorProps): JSX.Element => {
  const [pdf, setPdf] = useState<{ name: string; bytes: Uint8Array } | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [page, setPage] = useState<Size>(A4);
  const [width, setWidth] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);
  const samples = useSampleTemplates();
  // Starts on the profile's template when it has one (loaded by the effect below)
  const [sampleId, setSampleId] = useState(initialTemplate ?? '');
  const placement = useStampPlacement(value, onChange, vistoBueno, page, width);
  const { stamp, shown, isDefault, rendered, scale } = placement;
  // pdf.js detaches the buffer it receives: it gets its own copy, stable while the bytes don't change
  const file = useMemo(() => (pdf ? { data: pdf.bytes.slice() } : null), [pdf]);

  useEffect(() => {
    const el = boxRef.current?.parentElement;
    if (!el) return;
    const update = (): void => setWidth(Math.max(0, Math.min(560, el.clientWidth - 24)));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return (): void => observer.disconnect();
  }, []);

  useEffect(() => onPageSize?.(page, numPages), [page, numPages, onPageSize]);

  // Opens on the profile's own template once (later picks are the user's)
  const { load } = samples;
  useEffect(() => {
    if (!initialTemplate) return;
    let active = true;
    void load(initialTemplate).then((picked): void => {
      if (!active) return;
      if (!picked) return setSampleId('');
      setPdf({ name: picked.name, bytes: picked.bytes });
      setPageNumber(1);
    });
    return (): void => {
      active = false;
    };
  }, [initialTemplate, load]);

  const choosePdf = async (given?: PickedFile): Promise<void> => {
    const picked = given ?? (await pickPdf().catch(() => null));
    if (!picked) return;
    setSampleId('');
    setPdf({ name: picked.name, bytes: picked.bytes });
    setPageNumber(1);
  };

  // One of the API's templates (e.g. a real SGD oficio) as the sample
  const chooseTemplate = async (id: string): Promise<void> => {
    setSampleId(id);
    if (!id) return;
    const picked = await samples.load(id);
    if (!picked) return setSampleId('');
    setPdf({ name: picked.name, bytes: picked.bytes });
    setPageNumber(1);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" size="sm" className="gap-1.5" onClick={(): void => void choosePdf()}>
          <FileUp size={14} /> {pdf ? 'Cambiar PDF de muestra' : 'Cargar PDF de muestra'}
        </Button>
        {samples.available && (
          <Select className="h-8 w-auto max-w-56 text-xs" aria-label="Plantilla de muestra" value={sampleId} disabled={samples.loadingId !== null} onChange={(e): void => void chooseTemplate(e.target.value)}>
            <option value="">{samples.loadingId ? 'Cargando plantilla…' : 'Usar una plantilla…'}</option>
            {samples.groups.map((g) => (
              <optgroup key={g.label} label={g.label}>
                {g.templates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                    {t.pages > 1 ? ` (${t.pages} pág.)` : ''}
                  </option>
                ))}
              </optgroup>
            ))}
          </Select>
        )}
        {numPages > 1 && (
          <Select className="h-8 w-auto text-xs" value={pageNumber} onChange={(e): void => setPageNumber(Number(e.target.value))}>
            {Array.from({ length: numPages }, (_, i) => (
              <option key={i} value={i + 1}>
                Página {i + 1}
              </option>
            ))}
          </Select>
        )}
        <Button type="button" variant="ghost" size="sm" className="gap-1.5" disabled={isDefault} onClick={(): void => onChange({ x: 0, y: 0 })}>
          <RotateCcw size={14} /> Posición por defecto
        </Button>
        <span className="truncate text-[11px] text-muted-foreground">{pdf ? pdf.name : 'Página A4 en blanco · arrastra un PDF encima'}</span>
      </div>

      <FileDropZone extensions={['pdf']} label="Suelta un PDF de muestra" onFiles={([file]): void => void choosePdf(file)} className="rounded-lg bg-secondary p-3">
        <div
          ref={boxRef}
          className="relative mx-auto cursor-crosshair touch-none bg-white shadow-lg select-none"
          style={{ width: width || undefined, height: rendered.h || undefined }}
          onPointerDown={(e): void => {
            if (!width) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            placement.start(...local(e));
          }}
          onPointerMove={(e): void => placement.move(...local(e))}
          onPointerUp={placement.end}
          onPointerCancel={placement.end}
        >
          {file && width > 0 && (
            <Document file={file} options={PDF_OPTIONS} suspense={false} onLoadSuccess={({ numPages: n }): void => setNumPages(n)} loading={<p className="p-4 text-xs text-muted-foreground">Abriendo PDF…</p>} error={<p className="p-4 text-xs text-destructive">No se pudo abrir el PDF.</p>}>
              <Page pageNumber={pageNumber} width={width} suspense={false} error={<p className="p-4 text-xs text-destructive">No se pudo mostrar la página.</p>} renderTextLayer={false} renderAnnotationLayer={false} onLoadSuccess={(p): void => setPage({ w: p.originalWidth, h: p.originalHeight })} />
            </Document>
          )}
          {width > 0 && (
            <div className={cn('absolute flex items-center justify-center rounded-sm border-2 text-[10px] font-bold', isDefault ? 'pointer-events-none border-dashed border-brand/50 bg-brand-soft text-brand/60' : 'cursor-move border-brand bg-brand-soft text-brand shadow-md')} style={{ left: shown.x * rendered.w, top: shown.y * rendered.h, width: stamp.w * scale, height: stamp.h * scale }}>
              {isDefault ? 'Por defecto' : vistoBueno ? 'V°B°' : 'Firma'}
            </div>
          )}
        </div>
      </FileDropZone>

      {samples.error && <p className="text-xs text-destructive">No se pudo cargar la plantilla: {samples.error}</p>}

      <PositionReadout value={value} page={page} stamp={stamp} />
    </div>
  );
};
