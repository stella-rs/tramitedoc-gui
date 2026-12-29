import type { JSX } from 'react';
import { fractionToPoints, isDefaultPosition, toPdfRect } from '../lib/stamp-math';
import type { PositionReadoutProps } from '../types';

const Cell = ({ label, value }: { label: string; value: string }): JSX.Element => (
  <div className="rounded-md border bg-muted/30 px-2.5 py-1.5">
    <p className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase">{label}</p>
    <p className="font-mono text-xs">{value}</p>
  </div>
);

// The position's numbers: stored fractions and their equivalent in points
export const PositionReadout = ({ value, page, stamp }: PositionReadoutProps): JSX.Element => {
  if (isDefaultPosition(value)) {
    return <p className="text-[11px] text-muted-foreground">stamp_x = 0, stamp_y = 0: el motor usa su posición por defecto (firma arriba a la derecha, V°B° abajo a la izquierda y apilado). Haz clic sobre la página para fijar una.</p>;
  }
  const pts = fractionToPoints(value, page);
  const rect = toPdfRect(value, page, stamp);
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      <Cell label="stamp_x" value={value.x.toFixed(4)} />
      <Cell label="stamp_y" value={value.y.toFixed(4)} />
      <Cell label="x, y (pt, sup. izq.)" value={`${pts.x.toFixed(1)}, ${pts.y.toFixed(1)}`} />
      <Cell label="Rect PDF (pt)" value={`${rect.llx.toFixed(0)} ${rect.lly.toFixed(0)} ${rect.urx.toFixed(0)} ${rect.ury.toFixed(0)}`} />
      <p className="col-span-full text-[11px] text-muted-foreground">
        Página de {page.w.toFixed(1)} × {page.h.toFixed(1)} pt · sello ≈ {stamp.w.toFixed(0)} × {stamp.h.toFixed(0)} pt. Las fracciones valen para cualquier tamaño de página.
      </p>
    </div>
  );
};
