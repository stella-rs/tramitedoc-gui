import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { Document, Page } from "react-pdf";
import { FileUp, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/form";
import { pickPdf } from "@/lib/pick-pdf";
import "@/lib/pdfjs";
import { cn } from "@/lib/utils";
import { PositionReadout } from "./position-readout";
import { A4, DEFAULT_POSITION, STAMP_SIZE, centeredAt, clampStamp, isDefaultPosition, pixelsToFraction, type Fraction, type Size } from "./stamp-math";

interface PositionEditorProps {
  value: Fraction;
  onChange: (value: Fraction) => void;
  vistoBueno: boolean;
  /** Tamaño de la página mostrada (para el panel Firma Perú). */
  onPageSize?: (size: Size, pageCount: number) => void;
}

/** Ubica el sello sobre un PDF de muestra (o una A4 en blanco) con clic o arrastre. */
export function PositionEditor({ value, onChange, vistoBueno, onPageSize }: PositionEditorProps) {
  const [pdf, setPdf] = useState<{ name: string; bytes: Uint8Array } | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [page, setPage] = useState<Size>(A4);
  const [width, setWidth] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);
  const dragOffset = useRef<{ dx: number; dy: number } | null>(null);

  const kind = vistoBueno ? "visto_bueno" : "firma";
  const stamp = STAMP_SIZE[kind];
  const rendered: Size = { w: width, h: width * (page.h / page.w) };
  const scale = width / page.w;
  const isDefault = isDefaultPosition(value);
  const shown = isDefault ? DEFAULT_POSITION[kind] : value;
  const file = useMemo(() => (pdf ? { data: pdf.bytes.slice() } : null), [pdf]);

  useEffect(() => {
    const el = boxRef.current?.parentElement;
    if (!el) return;
    const update = () => setWidth(Math.max(0, Math.min(560, el.clientWidth - 24)));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => onPageSize?.(page, numPages), [page, numPages, onPageSize]);

  const choosePdf = async () => {
    const picked = await pickPdf().catch(() => null);
    if (!picked) return;
    setPdf({ name: picked.name, bytes: picked.bytes });
    setPageNumber(1);
  };

  const localPoint = (e: PointerEvent) => {
    const rect = boxRef.current!.getBoundingClientRect();
    return { px: e.clientX - rect.left, py: e.clientY - rect.top };
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!width) return;
    const { px, py } = localPoint(e);
    const left = shown.x * rendered.w;
    const top = shown.y * rendered.h;
    const inside = !isDefault && px >= left && px <= left + stamp.w * scale && py >= top && py <= top + stamp.h * scale;
    boxRef.current!.setPointerCapture(e.pointerId);
    if (inside) {
      dragOffset.current = { dx: px - left, dy: py - top };
    } else {
      const next = centeredAt(px, py, rendered, page, stamp);
      onChange(next);
      dragOffset.current = { dx: (stamp.w * scale) / 2, dy: (stamp.h * scale) / 2 };
    }
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragOffset.current) return;
    const { px, py } = localPoint(e);
    onChange(clampStamp(pixelsToFraction(px - dragOffset.current.dx, py - dragOffset.current.dy, rendered), page, stamp));
  };

  const endDrag = () => {
    dragOffset.current = null;
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" size="sm" className="gap-1.5" onClick={choosePdf}>
          <FileUp size={14} /> {pdf ? "Cambiar PDF de muestra" : "Cargar PDF de muestra"}
        </Button>
        {numPages > 1 && (
          <Select className="h-8 w-auto text-xs" value={pageNumber} onChange={(e) => setPageNumber(Number(e.target.value))}>
            {Array.from({ length: numPages }, (_, i) => (
              <option key={i} value={i + 1}>
                Página {i + 1}
              </option>
            ))}
          </Select>
        )}
        <Button type="button" variant="ghost" size="sm" className="gap-1.5" disabled={isDefault} onClick={() => onChange({ x: 0, y: 0 })}>
          <RotateCcw size={14} /> Posición por defecto
        </Button>
        <span className="truncate text-[11px] text-muted-foreground">{pdf ? pdf.name : "Página A4 en blanco"}</span>
      </div>

      <div className="rounded-lg bg-neutral-200 p-3 dark:bg-neutral-800">
        <div
          ref={boxRef}
          className="relative mx-auto touch-none select-none cursor-crosshair bg-white shadow-lg"
          style={{ width: width || undefined, height: rendered.h || undefined }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          {file && width > 0 && (
            <Document
              file={file}
              onLoadSuccess={({ numPages: n }) => setNumPages(n)}
              loading={<p className="p-4 text-xs text-muted-foreground">Abriendo PDF…</p>}
              error={<p className="p-4 text-xs text-red-500">No se pudo abrir el PDF.</p>}
            >
              <Page
                pageNumber={pageNumber}
                width={width}
                renderTextLayer={false}
                renderAnnotationLayer={false}
                onLoadSuccess={(p) => setPage({ w: p.originalWidth, h: p.originalHeight })}
              />
            </Document>
          )}
          {width > 0 && (
            <div
              className={cn(
                "absolute flex items-center justify-center rounded-sm border-2 text-[10px] font-bold",
                isDefault
                  ? "pointer-events-none border-dashed border-primary/50 bg-primary/5 text-primary/60"
                  : "cursor-move border-primary bg-primary/15 text-primary shadow-md"
              )}
              style={{ left: shown.x * rendered.w, top: shown.y * rendered.h, width: stamp.w * scale, height: stamp.h * scale }}
            >
              {isDefault ? "Por defecto" : vistoBueno ? "V°B°" : "Firma"}
            </div>
          )}
        </div>
      </div>

      <PositionReadout value={value} page={page} stamp={stamp} />
    </div>
  );
}
