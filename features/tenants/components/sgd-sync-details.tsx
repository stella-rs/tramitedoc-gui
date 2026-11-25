'use client';

import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import type { JSX } from 'react';
import { timeAgo } from '@/features/home/lib/home-stats';
import { SystemFact } from '@/features/systems/components/system-fact';
import { formatDateTime } from '@/lib/format';
import { checkRows, syncState } from '../lib/sgd-sync';
import type { SgdSyncDetailsProps } from '../types';
import { SgdSyncBadge } from './sgd-sync-badge';

const TONE_ICON = {
  ok: <CheckCircle2 size={13} className="shrink-0 text-success" />,
  warning: <AlertTriangle size={13} className="shrink-0 text-warning" />,
  info: <Info size={13} className="shrink-0 text-muted-foreground" />,
};

// What the SGD of one credential last reported: when, version, app URL, IP and its integration checks
export const SgdSyncDetails = ({ report }: SgdSyncDetailsProps): JSX.Element => {
  const state = syncState(report);
  if (!report)
    return (
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-dashed p-3 text-xs text-muted-foreground">
        <SgdSyncBadge state={state} /> El SGD aún no reportó su estado con esta credencial.
      </div>
    );
  const rows = checkRows(report.checks);
  return (
    <div className="space-y-3 rounded-lg border bg-surface p-3">
      <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <SystemFact label="Última sincronización">
          <span className="flex flex-wrap items-center gap-1.5" title={formatDateTime(report.reported_at)}>
            <SgdSyncBadge state={state} /> {timeAgo(report.reported_at)}
          </span>
          <span className="block text-[11px] text-muted-foreground">{formatDateTime(report.reported_at)}</span>
        </SystemFact>
        <SystemFact label="Versión del SGD">
          <code className="font-mono text-xs">{report.version || '—'}</code>
        </SystemFact>
        <SystemFact label="URL de la aplicación">
          {report.app_url ? (
            <a href={report.app_url} target="_blank" rel="noreferrer" className="break-all text-brand hover:underline">
              {report.app_url}
            </a>
          ) : (
            '—'
          )}
        </SystemFact>
        <SystemFact label="IP de origen">
          <code className="font-mono text-xs">{report.remote_ip || '—'}</code>
        </SystemFact>
      </dl>
      {rows.length > 0 && (
        <ul className="grid gap-1.5 border-t pt-3 text-xs sm:grid-cols-2">
          {rows.map((r) => (
            <li key={r.key} className="flex min-w-0 items-start gap-1.5">
              {TONE_ICON[r.tone]}
              <span className="min-w-0">
                <span className="font-medium">{r.label}:</span> <span className="break-all text-muted-foreground">{r.value}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
