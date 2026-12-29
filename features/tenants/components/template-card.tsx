import type { JSX } from 'react';
import type { TemplateCardProps } from '../types';
import { TemplateSyncBadge } from './template-sync-badge';

// One document type in the cards view: a bigger thumbnail and the same controls as its row
export const TemplateCard = ({ row, parts }: TemplateCardProps): JSX.Element => (
  <article aria-label={row.type.name} className="flex flex-col gap-4 rounded-lg border bg-background p-4">
    <div className="flex items-start gap-4">
      {parts.thumbnail('card')}
      <div className="min-w-0 flex-1 space-y-3">
        <div className="space-y-1.5">
          <h3 className="text-sm font-semibold">{row.type.name}</h3>
          <p className="font-mono text-[11px] text-muted-foreground">
            {row.type.code}
            {row.type.group && ` · ${row.type.group}`}
            {!row.type.active && ' · inactivo'}
          </p>
          <TemplateSyncBadge state={row.sync} />
        </div>
        {parts.docx}
      </div>
    </div>
    <div className="border-t pt-3">
      <p className="mb-1.5 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">PDF con guías</p>
      {parts.pdf}
    </div>
    <div className="mt-auto flex items-end gap-3 border-t pt-3">
      <div className="min-w-0 flex-1 space-y-1.5">
        <p className="text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">Sello</p>
        {parts.guide}
      </div>
      {parts.test}
    </div>
  </article>
);
