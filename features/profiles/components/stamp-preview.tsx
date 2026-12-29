import type { JSX } from 'react';
import { logoKindInfo } from '@/features/systems/lib/logos';
import { NO_LOGO, stampPreview } from '../lib/stamp-preview';
import type { StampPreviewProps } from '../types';

// Sample of a stamp with the institution's logo, drawn to scale on white like the page it goes on
export const StampPreview = ({ kind, logo, label, scale }: StampPreviewProps): JSX.Element => {
  const s = stampPreview(kind, logo?.size ?? NO_LOGO, label);
  return (
    <svg role="img" aria-label={`Muestra del sello ${logoKindInfo(kind).label}`} viewBox={`0 0 ${s.w} ${s.h}`} width={s.w * scale} height={s.h * scale} className="h-auto max-w-full overflow-visible fill-black" fontFamily="Helvetica, Arial, sans-serif">
      {logo ? <image href={logo.src} x={s.logo.x} y={s.logo.y} width={s.logo.w} height={s.logo.h} /> : <rect x={s.logo.x} y={s.logo.y} width={s.logo.w} height={s.logo.h} fill="#d4d4d4" />}
      {s.bars.map((b) => (
        <rect key={b.x} x={b.x} y={b.y} width={b.w} height={b.h} />
      ))}
      {s.texts.map((t) => (
        <text key={`${t.x}-${t.y}`} x={t.x} y={t.y} fontSize={t.size} fontWeight={t.bold ? 700 : 400} textAnchor={t.centered ? 'middle' : 'start'}>
          {t.text}
        </text>
      ))}
    </svg>
  );
};
