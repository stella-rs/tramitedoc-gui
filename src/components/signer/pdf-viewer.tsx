import { useState, useRef, useEffect, useMemo } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import { FileCheck, Loader2, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

// The `?url` suffix is Vite's explicit "give me the bundled asset URL"
// import — `new URL("pdfjs-dist/...", import.meta.url)` looks similar but
// only rewrites relative (`./`) specifiers, so it silently resolved to a
// nonexistent path here and made every PDF fail to load.
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const DEFAULT_STAMP = { w: 110, h: 55 };

interface PDFViewerProps {
  fileData: Uint8Array | null;
  className?: string;
  isPickingPosition?: boolean;
  onPositionSelected?: (x: number, y: number) => void;
  onPagesLoaded?: (count: number) => void;
  stampSize?: { w: number; h: number };
}

export function PDFViewer({
  fileData,
  className,
  isPickingPosition = false,
  onPositionSelected,
  onPagesLoaded,
  stampSize = DEFAULT_STAMP,
}: PDFViewerProps) {
  const [numPages, setNumPages] = useState<number>(0);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [lockedPos, setLockedPos] = useState<{ x: number; y: number } | null>(null);
  const [pageWidth, setPageWidth] = useState<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => setPageWidth(el.clientWidth - 32);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
    setNumPages(numPages);
    onPagesLoaded?.(numPages);
  }

  // react-pdf treats a new `file` object identity as a brand new document —
  // an inline `{ data: fileData }` literal is recreated on every render
  // (e.g. the ResizeObserver below updating pageWidth), which aborts the
  // in-flight load and gets stuck showing the error state. Memoize it so
  // it's only a "new" file when the actual bytes change.
  // pdf.js transfers (detaches) the underlying ArrayBuffer to its worker on
  // load, so handing it the caller's own Uint8Array would leave that buffer
  // unusable afterwards. `.slice()` gives pdf.js its own copy to consume.
  const fileSource = useMemo(() => (fileData ? { data: fileData.slice() } : null), [fileData]);

  function onDocumentLoadError(err: Error) {
    // eslint-disable-next-line no-console
    console.error("PDFViewer: fallo al cargar el documento", err, {
      byteLength: fileData?.byteLength,
    });
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isPickingPosition) return;
    const el = containerRef.current;
    const rect = el?.getBoundingClientRect();
    if (rect && el) {
      setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top + el.scrollTop });
    }
  };

  const handleMouseLeave = () => setMousePos({ x: 0, y: 0 });

  const handlePageClick = (e: React.MouseEvent) => {
    if (!isPickingPosition) return;
    const pageElement = e.currentTarget as HTMLElement;
    const rect = pageElement.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left - stampSize.w / 2) / rect.width));
    const y = Math.max(0, Math.min(1, (e.clientY - rect.top - stampSize.h / 2) / rect.height));
    setLockedPos({ x: mousePos.x, y: mousePos.y });
    onPositionSelected?.(x, y);
  };

  return (
    <div className={cn("bg-muted/30 rounded-lg border overflow-hidden flex flex-col h-full", className)}>
      <div className="bg-muted px-3 py-2 border-b flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <FileCheck size={14} className="text-muted-foreground" />
          <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
            Visor ({numPages || "?"} pág.)
          </span>
        </div>
        <div className="flex items-center gap-2">
          {isPickingPosition && (
            <Badge variant="secondary" className="text-[9px] h-4 bg-yellow-500/10 text-yellow-600 border-yellow-500/20 animate-pulse">
              Haz clic para ubicar la firma
            </Badge>
          )}
        </div>
      </div>

      <div
        ref={containerRef}
        className={cn(
          "flex-1 relative bg-neutral-200 overflow-y-auto custom-scrollbar p-4 space-y-4",
          isPickingPosition ? "cursor-crosshair" : "cursor-default"
        )}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        {fileSource ? (
          <Document
            file={fileSource}
            onLoadSuccess={onDocumentLoadSuccess}
            onLoadError={onDocumentLoadError}
            onSourceError={onDocumentLoadError}
            loading={
              <div className="flex flex-col items-center justify-center py-20 space-y-3">
                <Loader2 size={32} className="animate-spin text-primary/50" />
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Abriendo PDF...</p>
              </div>
            }
            error={
              <div className="flex flex-col items-center justify-center py-20 text-red-500 space-y-2">
                <AlertCircle size={32} />
                <p className="text-xs font-medium">Error al cargar el documento.</p>
              </div>
            }
            className="flex flex-col items-center gap-4"
          >
            {Array.from(new Array(numPages), (_, index) => (
              <div
                key={`page_${index + 1}`}
                className="relative shadow-xl border border-neutral-300 bg-white group"
                style={{ width: pageWidth > 0 ? pageWidth : undefined }}
                onClick={handlePageClick}
              >
                <Page
                  pageNumber={index + 1}
                  renderTextLayer={false}
                  renderAnnotationLayer={false}
                  width={pageWidth > 0 ? pageWidth : undefined}
                />
                <div className="absolute top-2 right-2 bg-black/50 text-white text-[8px] px-1.5 py-0.5 rounded backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity font-bold">
                  PÁGINA {index + 1}
                </div>
              </div>
            ))}
          </Document>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground space-y-2">
            <FileCheck size={32} className="opacity-40" />
            <p className="text-xs">Elige un PDF para empezar.</p>
          </div>
        )}

        {!isPickingPosition && lockedPos && (
          <div
            className="absolute z-40 border-2 border-primary bg-primary/10 pointer-events-none rounded shadow-lg flex items-center justify-center"
            style={{
              left: lockedPos.x,
              top: lockedPos.y,
              width: `${stampSize.w}px`,
              height: `${stampSize.h}px`,
              transform: "translate(-50%, -50%)",
            }}
          >
            <FileCheck size={16} className="text-primary opacity-50" />
          </div>
        )}

        {isPickingPosition && mousePos.x > 0 && (
          <div
            className="absolute z-50 border-2 border-primary bg-primary/20 pointer-events-none rounded shadow-2xl flex items-center justify-center"
            style={{
              left: mousePos.x,
              top: mousePos.y,
              width: `${stampSize.w}px`,
              height: `${stampSize.h}px`,
              transform: "translate(-50%, -50%)",
            }}
          >
            <FileCheck size={18} className="text-primary opacity-60" />
            <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 bg-primary text-white text-[8px] px-1 rounded whitespace-nowrap font-mono shadow-sm">
              Firma aquí
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
