/** Authorized users, one per line or comma-separated -> list without blanks or duplicates. */
export function parseSubjects(text: string): string[] {
  return [...new Set(text.split(/[\n,]/).map((s) => s.trim()).filter(Boolean))];
}

/** Days until expiry (negative if already expired). */
export function daysLeft(iso: string, now = Date.now()): number {
  return Math.floor((new Date(iso).getTime() - now) / 86_400_000);
}
