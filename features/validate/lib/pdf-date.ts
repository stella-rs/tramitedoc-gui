// PDF date (D:YYYYMMDDHHmmss±HH'mm', the agent drops the "D:") as dd/mm/yyyy hh:mm; anything else as is
export const formatPdfDate = (raw: string): string => {
  const m = raw.match(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/);
  if (!m) return raw || '—';
  const [, year, month, day, hour, minute] = m;
  return `${day}/${month}/${year} ${hour}:${minute}`;
};
