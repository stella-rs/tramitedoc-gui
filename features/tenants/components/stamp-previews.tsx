'use client';

import type { JSX } from 'react';
import { Table, Td, Th, THead, Tr } from '@/components/ui/table';
import { CardsHeader, ViewToggle } from '@/components/ui/view-toggle';
import { LOGO_KINDS } from '@/features/systems/lib/logos';
import { useViewMode } from '@/hooks/use-view-mode';
import type { StampPreviewsProps } from '../types';
import { StampPreview } from '@/features/profiles/components/stamp-preview';

// Every stamp made from the institution's logo, as a list or cards
export const StampPreviews = (props: StampPreviewsProps): JSX.Element => {
  const view = useViewMode('logos-view');
  return (
    <section aria-label="Sellos con este logo" className="space-y-3">
      <h3 className="text-sm font-semibold">Así queda en cada sello</h3>
      {view.mode === 'cards' ? (
        <>
          <CardsHeader title="Tipo de sello" view={view} />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {LOGO_KINDS.map(({ kind, label, usage }) => (
              <article key={kind} aria-label={label} className="flex flex-col gap-3 rounded-xl border bg-background p-4">
                <div className="flex h-32 items-center justify-center rounded-lg border bg-white p-3 text-black">
                  <StampPreview {...props} kind={kind} scale={1.5} />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-semibold">{label}</h4>
                  <p className="text-xs leading-5 text-muted-foreground">{usage}</p>
                </div>
              </article>
            ))}
          </div>
        </>
      ) : (
        <Table>
          <THead>
            <tr>
              <Th className="w-80">Muestra</Th>
              <Th>
                <div className="flex items-center justify-between gap-3">
                  Tipo de sello
                  <ViewToggle {...view} />
                </div>
              </Th>
            </tr>
          </THead>
          <tbody>
            {LOGO_KINDS.map(({ kind, label, usage }) => (
              <Tr key={kind}>
                <Td>
                  <div className="flex h-24 w-72 items-center justify-center rounded border bg-white p-2 text-black">
                    <StampPreview {...props} kind={kind} scale={1.2} />
                  </div>
                </Td>
                <Td>
                  <p className="font-medium">{label}</p>
                  <p className="text-[11px] leading-4 text-muted-foreground">{usage}</p>
                </Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      )}
    </section>
  );
};
