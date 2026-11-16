/** Usuarios autorizados escritos uno por línea o separados por comas → lista sin vacíos ni repetidos. */
export function parseSubjects(text: string): string[] {
  return [...new Set(text.split(/[\n,]/).map((s) => s.trim()).filter(Boolean))];
}

/** Días hasta el vencimiento (negativo si ya venció). */
export function daysLeft(iso: string, now = Date.now()): number {
  return Math.floor((new Date(iso).getTime() - now) / 86_400_000);
}
