import { useEffect, useMemo, useRef, useState } from "react";
import { Document, Page } from "react-pdf";
import { AlertCircle, Download, FileText, Loader2 } from "lucide-react";
import { PDFViewer } from "@/components/signer/pdf-viewer";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { saveFile } from "@/lib/save-file";
import { cn } from "@/lib/utils";

import "@/lib/pdfjs";

const THUMB_WIDTH = 56;

/** First page of a PDF as a small clickable thumbnail; a placeholder while `bytes` loads. */
export function PdfThumbnail({
  bytes,
  loading,
  failed,
  label,
  onOpen,
}: {
  bytes: Uint8Array | null;
  loading?: boolean;
  failed?: boolean;
  label: string;
  onOpen: () => void;
}) {
  const [renderFailed, setRenderFailed] = useState(false);
  // pdf.js detaches the buffer it receives, so it gets its own copy (and a stable object, or it reloads).
  const file = useMemo(() => (bytes ? { data: bytes.slice() } : null), [bytes]);
  const broken = failed || renderFailed;

  return (
    <button
      type="button"
      onClick={onOpen}
      disabled={!bytes}
      title={`Ver ${label}`}
      aria-label={`Ver ${label}`}
      className={cn(
        "relative flex h-[78px] w-[56px] shrink-0 items-center justify-center overflow-hidden rounded-md border bg-white shadow-sm transition outline-none",
        "focus-visible:ring-3 focus-visible:ring-ring/50 enabled:hover:-translate-y-0.5 enabled:hover:shadow-md disabled:cursor-default"
      )}
    >
      {file && !broken ? (
        <Document file={file} loading={<Loader2 size={14} className="animate-spin text-muted-foreground" />} onLoadError={() => setRenderFailed(true)} error={<FileText size={18} className="text-muted-foreground" />}>
          <Page pageNumber={1} width={THUMB_WIDTH} renderTextLayer={false} renderAnnotationLayer={false} />
        </Document>
      ) : loading ? (
        <Loader2 size={14} className="animate-spin text-muted-foreground" />
      ) : broken ? (
        <AlertCircle size={16} className="text-muted-foreground" />
      ) : (
        <FileText size={18} className="text-muted-foreground" />
      )}
    </button>
  );
}

export interface PreviewDoc {
  title: string;
  description?: string;
  filename: string;
  bytes: Uint8Array;
}

/** Full PDF preview (every page) with a download button. */
export function PdfPreviewDialog({ doc, onClose }: { doc: PreviewDoc | null; onClose: () => void }) {
  // Keep the last document while the dialog animates out.
  const last = useRef<PreviewDoc | null>(null);
  useEffect(() => {
    if (doc) last.current = doc;
  }, [doc]);
  const shown = doc ?? last.current;

  return (
    <Dialog open={!!doc} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex h-[90vh] flex-col gap-3 sm:max-w-4xl">
        <DialogHeader className="pr-10">
          <DialogTitle>{shown?.title ?? "Vista previa"}</DialogTitle>
          {shown?.description && <DialogDescription>{shown.description}</DialogDescription>}
        </DialogHeader>
        <div className="min-h-0 flex-1">{shown && <PDFViewer fileData={shown.bytes} className="h-full" />}</div>
        {shown && (
          <div className="flex justify-end">
            <Button variant="outline" size="sm" className="gap-1.5" onClick={() => void saveFile(shown.bytes, shown.filename)}>
              <Download size={14} /> Descargar
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
