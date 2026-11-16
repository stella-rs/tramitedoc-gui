'use client';

import { Upload } from 'lucide-react';
import { useRef, useState, type DragEvent, type JSX, type ReactNode } from 'react';
import { dropRejection, splitDropped } from '@/lib/file-drop';
import { readBrowserFiles } from '@/lib/pick-pdf';
import { cn } from '@/lib/utils';
import type { PickedFile } from '@/lib/types';

interface FileDropZoneProps {
  // Accepted extensions, without the dot
  extensions: string[];
  multiple?: boolean;
  disabled?: boolean;
  // Shown over the area while a file is dragged on it
  label: string;
  onFiles: (files: PickedFile[]) => void;
  // A drop with no accepted file, or a read failure
  onReject?: (message: string) => void;
  className?: string;
  children: ReactNode;
}

const hasFiles = (e: DragEvent): boolean => [...e.dataTransfer.types].includes('Files');

// Wraps an area so files can be dropped on it: highlights while dragging, filters by extension and hands back the read files
export const FileDropZone = ({ extensions, multiple = false, disabled = false, label, onFiles, onReject, className, children }: FileDropZoneProps): JSX.Element => {
  const [dragging, setDragging] = useState(false);
  // dragenter/dragleave also fire for every child: count them so the highlight doesn't flicker
  const depth = useRef(0);

  const enter = (e: DragEvent): void => {
    if (disabled || !hasFiles(e)) return;
    e.preventDefault();
    depth.current += 1;
    setDragging(true);
  };
  const over = (e: DragEvent): void => {
    if (disabled || !hasFiles(e)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };
  const leave = (): void => {
    depth.current = Math.max(0, depth.current - 1);
    if (depth.current === 0) setDragging(false);
  };
  const drop = (e: DragEvent): void => {
    if (disabled || !hasFiles(e)) return;
    e.preventDefault();
    depth.current = 0;
    setDragging(false);
    const { accepted, rejected } = splitDropped([...e.dataTransfer.files], extensions, multiple);
    const problem = dropRejection(accepted.length, rejected.length, extensions);
    if (problem) {
      onReject?.(problem);
      return;
    }
    readBrowserFiles(accepted).then(onFiles, (err: unknown) => onReject?.(err instanceof Error ? err.message : 'No se pudo leer el archivo.'));
  };

  return (
    <div onDragEnter={enter} onDragOver={over} onDragLeave={leave} onDrop={drop} className={cn('relative', className)}>
      {children}
      {dragging && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 rounded-[inherit] border-2 border-dashed border-brand bg-brand-soft/90 text-brand backdrop-blur-[1px]">
          <Upload size={22} />
          <span className="px-3 text-center text-sm font-medium">{label}</span>
        </div>
      )}
    </div>
  );
};
