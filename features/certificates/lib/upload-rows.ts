import type { PickedFile } from '@/lib/types';
import type { AddFilesResult, SharedPassword, UploadRow, UploadSummary } from '../types';

// Uploads running at once in the bulk dialog
export const UPLOAD_CONCURRENCY = 3;

const CERT_FILE = /\.(pfx|p12)$/i;

// "Juan Pérez.pfx" → "Juan Pérez" (folder and extension dropped)
export const nameFromFilename = (filename: string): string => {
  const base = filename.split(/[\\/]/).pop() ?? filename;
  return base.replace(CERT_FILE, '').trim() || base;
};

export const isCertificateFile = (filename: string): boolean => CERT_FILE.test(filename);

// Same file name and size as a row already in the list
const sameFile = (a: PickedFile, b: PickedFile): boolean => a.name === b.name && a.bytes.length === b.bytes.length;

// New pending rows for the .pfx/.p12 files that aren't in the list yet
export const addFiles = (existing: UploadRow[], files: PickedFile[], makeId: () => string): AddFilesResult => {
  const rows: UploadRow[] = [];
  let ignored = 0;
  let duplicates = 0;
  for (const file of files) {
    if (!isCertificateFile(file.name)) {
      ignored++;
    } else if ([...existing, ...rows].some((r) => sameFile(r.file, file))) {
      duplicates++;
    } else {
      rows.push({ id: makeId(), file, name: nameFromFilename(file.name), password: '', status: 'pending', error: null });
    }
  }
  return { rows, ignored, duplicates };
};

// Spanish notice for skipped files, or null when none was skipped
export const skippedNotice = ({ ignored, duplicates }: Pick<AddFilesResult, 'ignored' | 'duplicates'>): string | null => {
  const parts = [ignored ? `${ignored} archivo(s) no son .pfx/.p12` : '', duplicates ? `${duplicates} ya estaban en la lista` : ''].filter(Boolean);
  return parts.length ? `Se omitieron: ${parts.join('; ')}.` : null;
};

// Password sent for a row: its own, or the shared one when the toggle is on and the row has none
export const rowPassword = (row: Pick<UploadRow, 'password'>, shared: SharedPassword): string => (shared.enabled && !row.password ? shared.value : row.password);

// Rows that "Subir" sends: pending or failed
export const isUploadable = (row: UploadRow): boolean => row.status === 'pending' || row.status === 'error';

// Validation before calling the API; null when the row can go
export const rowProblem = (row: UploadRow): string | null => (row.name.trim() ? null : 'El nombre es obligatorio.');

export const summarize = (rows: UploadRow[]): UploadSummary => ({
  total: rows.length,
  pending: rows.filter((r) => r.status === 'pending').length,
  uploading: rows.filter((r) => r.status === 'uploading').length,
  uploaded: rows.filter((r) => r.status === 'uploaded').length,
  failed: rows.filter((r) => r.status === 'error').length,
});

// Runs `worker` over `items` with at most `limit` running at once, in order
export const runPool = async <T>(items: T[], limit: number, worker: (item: T) => Promise<void>): Promise<void> => {
  let next = 0;
  const lane = async (): Promise<void> => {
    while (next < items.length) await worker(items[next++]);
  };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(limit, items.length)) }, lane));
};
