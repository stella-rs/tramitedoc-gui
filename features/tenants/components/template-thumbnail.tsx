'use client';

import { AlertCircle, FileText, Loader2 } from 'lucide-react';
import { useMemo, type JSX } from 'react';
import { useSeen } from '@/hooks/use-seen';
import { base64ToBytes } from '@/lib/bytes';
import { cn } from '@/lib/utils';
import { useDocxView } from '../hooks/use-docx-view';
import { useGetTemplate } from '../hooks/use-get-template';
import type { DocxThumbnailProps, TemplateThumbnailPageProps, TemplateThumbnailProps } from '../types';

// `width` must match the frame's; the list one is the size of the test PDF's thumbnail
const SIZES = {
  list: { width: 56, frame: 'h-[78px] w-[56px]' },
  card: { width: 120, frame: 'h-[168px] w-[120px]' },
} as const;

const Loading = (): JSX.Element => <Loader2 size={14} className="animate-spin text-muted-foreground" />;
const Failed = (): JSX.Element => <AlertCircle size={16} className="text-muted-foreground" />;

const FirstPage = ({ bytes, size }: DocxThumbnailProps): JSX.Element => {
  const { hostRef, status } = useDocxView(bytes, SIZES[size].width);
  return (
    <>
      {status === 'rendering' && <Loading />}
      {status === 'failed' && <Failed />}
      <div ref={hostRef} hidden={status !== 'ready'} inert className="absolute top-0 left-0" />
    </>
  );
};

const ThumbnailPage = ({ tenantRef, code, sha256, size }: TemplateThumbnailPageProps): JSX.Element => {
  const { data, error } = useGetTemplate(tenantRef, code, sha256);
  const bytes = useMemo(() => (data ? base64ToBytes(data.docx_base64) : null), [data]);
  if (error) return <Failed />;
  return bytes ? <FirstPage bytes={bytes} size={size} /> : <Loading />;
};

// First page of a type's .docx; a click opens the preview. Without a template, an empty frame keeps the rows aligned
export const TemplateThumbnail = ({ size, tenantRef, code, template, label, onOpen }: TemplateThumbnailProps): JSX.Element => {
  const { ref, seen } = useSeen();
  if (!template || !code)
    return (
      <div aria-hidden="true" className={cn('flex shrink-0 items-center justify-center rounded border border-dashed bg-muted/40', SIZES[size].frame)}>
        <FileText size={18} className="text-muted-foreground/60" />
      </div>
    );
  return (
    <div ref={ref} className={cn('relative flex shrink-0 items-center justify-center overflow-hidden rounded border bg-white shadow-sm transition focus-within:ring-3 focus-within:ring-ring/50 hover:-translate-y-0.5 hover:shadow-md', SIZES[size].frame)}>
      {seen ? <ThumbnailPage tenantRef={tenantRef} code={code} sha256={template.sha256} size={size} /> : <Loading />}
      <button type="button" onClick={onOpen} title={`Ver la plantilla de ${label}`} aria-label={`Ver la plantilla de ${label}`} className="absolute inset-0 outline-none" />
    </div>
  );
};
