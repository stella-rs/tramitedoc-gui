import type { SgdCheckRow, SgdReport, SgdSyncState } from '../types';

// The SGD reports at least daily; a report older than this is out of date
export const SYNC_FRESH_HOURS = 26;

export const SYNC_LABELS: Record<SgdSyncState, string> = {
  synced: 'Sincronizado',
  stale: 'Desactualizado',
  never: 'Sin sincronizar',
};

// Sync state of one credential from its latest report
export const syncState = (report: Pick<SgdReport, 'reported_at'> | undefined, now: Date = new Date()): SgdSyncState => {
  const at = report ? Date.parse(report.reported_at) : NaN;
  if (Number.isNaN(at)) return 'never';
  return now.getTime() - at < SYNC_FRESH_HOURS * 3_600_000 ? 'synced' : 'stale';
};

// The latest report of a credential (the list comes newest first)
export const reportFor = (reports: SgdReport[], keyId: string): SgdReport | undefined => reports.find((r) => r.key_id === keyId);

const CHECK_LABELS: Record<string, string> = {
  tramitedoc: 'Conexión con tramitedoc',
  app_url: 'URL de la aplicación',
  onlyoffice: 'OnlyOffice',
  files_public_url: 'URL pública de archivos',
  turnstile: 'Turnstile (captcha)',
  smtp: 'Correo (SMTP)',
  zitadel: 'Zitadel',
  templates: 'Plantillas de documentos',
};

const isTemplates = (v: unknown): v is { with_template: number; total: number } => typeof v === 'object' && v !== null && typeof (v as { with_template?: unknown }).with_template === 'number' && typeof (v as { total?: unknown }).total === 'number';

// One row per check: known keys in Spanish (in this order), unknown ones raw after them; booleans as ok/warning
export const checkRows = (checks: Record<string, unknown> | null | undefined): SgdCheckRow[] => {
  const entries = Object.entries(checks ?? {});
  const known = Object.keys(CHECK_LABELS);
  entries.sort(([a], [b]) => (known.includes(a) ? known.indexOf(a) : known.length) - (known.includes(b) ? known.indexOf(b) : known.length) || a.localeCompare(b));
  return entries.map(([key, value]): SgdCheckRow => {
    const label = CHECK_LABELS[key] ?? key;
    if (typeof value === 'boolean') return { key, label, tone: value ? 'ok' : 'warning', value: value ? 'Correcto' : 'Con problemas' };
    if (key === 'templates' && isTemplates(value)) return { key, label, tone: value.total > 0 && value.with_template >= value.total ? 'ok' : 'warning', value: `${value.with_template} de ${value.total} tipos con plantilla` };
    if (value === null || value === undefined || value === '') return { key, label, tone: 'warning', value: '—' };
    return { key, label, tone: 'info', value: typeof value === 'object' ? JSON.stringify(value) : String(value) };
  });
};
