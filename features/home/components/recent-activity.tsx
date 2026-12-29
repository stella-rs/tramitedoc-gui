import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import Link from 'next/link';
import type { JSX } from 'react';
import { actionLabel } from '@/features/audit/lib/audit-labels';
import { formatDateTime } from '@/lib/format';
import { timeAgo } from '../lib/home-stats';
import type { RecentActivityProps } from '../types';
import { SignatureIcon } from './home-icons';

const SHOWN = 6;

// Latest signatures from the audit log
export const RecentActivity = ({ entries, loading }: RecentActivityProps): JSX.Element => (
  <section aria-labelledby="recent-title" className="flex flex-col rounded-xl border bg-background">
    <header className="flex items-center justify-between gap-3 border-b px-5 py-4">
      <h2 id="recent-title" className="text-sm font-semibold">
        Actividad reciente
      </h2>
      <Link href="/audit/" className="text-xs font-medium text-brand hover:underline">
        Ver auditoría
      </Link>
    </header>
    {loading ? (
      <div className="flex flex-1 items-center justify-center py-12">
        <Loader2 size={20} className="animate-spin text-brand" />
      </div>
    ) : entries.length === 0 ? (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-12 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-brand-soft text-brand">
          <SignatureIcon size={24} />
        </span>
        <p className="text-sm font-medium">Aún no hay firmas</p>
        <p className="max-w-xs text-xs text-muted-foreground">Cuando el SGD de una entidad firme un documento aparecerá aquí, con quién firmó y el resultado.</p>
      </div>
    ) : (
      <ul className="divide-y">
        {entries.slice(0, SHOWN).map((e): JSX.Element => (
          <li key={e.id} className="flex items-start gap-3 px-5 py-3">
            {e.success ? <CheckCircle2 aria-label="Correcta" size={18} className="mt-0.5 shrink-0 text-success" /> : <XCircle aria-label="Con error" size={18} className="mt-0.5 shrink-0 text-destructive" />}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm">
                <span className="font-medium">{e.signer?.name || e.key_name || 'Sin SGD'}</span>
                <span className="text-muted-foreground"> · {actionLabel(e.action)}</span>
              </p>
              <p className="truncate text-xs text-muted-foreground">{e.success ? `${e.key_name ?? '—'}${e.pages_stamped ? ` · ${e.pages_stamped} pág.` : ''}${e.signer?.mfa ? ' · con MFA' : ''}` : (e.error ?? 'Error')}</p>
            </div>
            <time dateTime={e.ts} title={formatDateTime(e.ts)} className="shrink-0 text-xs text-muted-foreground tabular-nums">
              {timeAgo(e.ts)}
            </time>
          </li>
        ))}
      </ul>
    )}
  </section>
);
