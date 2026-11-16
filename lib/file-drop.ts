// Pure rules for dropped files, shared by FileDropZone and its tests

// Lower-case extension without the dot ("" when none)
export const fileExtension = (name: string): string => {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : '';
};

// Splits dropped names into accepted and rejected by extension; with `multiple` false only the first accepted one is kept
export const splitDropped = <T extends { name: string }>(files: T[], extensions: string[], multiple: boolean): { accepted: T[]; rejected: T[] } => {
  const allowed = extensions.map((e) => e.toLowerCase());
  const accepted = files.filter((f) => allowed.includes(fileExtension(f.name)));
  const rejected = files.filter((f) => !accepted.includes(f));
  return { accepted: multiple ? accepted : accepted.slice(0, 1), rejected };
};

// "PDF", ".pfx o .p12": the accepted types for messages
export const describeExtensions = (extensions: string[]): string => {
  const list = extensions.map((e) => `.${e.toLowerCase()}`);
  return list.length > 1 ? `${list.slice(0, -1).join(', ')} o ${list[list.length - 1]}` : (list[0] ?? '');
};

// Message for a drop that brought nothing usable (null when something was accepted)
export const dropRejection = (acceptedCount: number, rejectedCount: number, extensions: string[]): string | null => {
  if (acceptedCount > 0 || rejectedCount === 0) return null;
  return `Solo se aceptan archivos ${describeExtensions(extensions)}.`;
};
