// Base64 (no data: prefix) to bytes
export const base64ToBytes = (base64: string): Uint8Array => {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
};

// Bytes to base64, in chunks so large PDFs don't overflow the call stack
export const bytesToBase64 = (bytes: Uint8Array): string => {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  return btoa(binary);
};

// File name without its folder; works with Unix and Windows paths
export const basename = (path: string): string => path.split(/[\\/]/).pop() ?? path;

// Downloads bytes as a file from the browser
export const downloadBytes = (bytes: Uint8Array, filename: string, type = 'application/pdf'): void => {
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout((): void => URL.revokeObjectURL(url), 1000);
};
