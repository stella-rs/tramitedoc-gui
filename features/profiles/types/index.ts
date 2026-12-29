import type { SystemLogoKind } from '@/features/systems/types';
import type { PickedFile } from '@/lib/types';
import type { TestTemplate } from '@/features/systems/types';

export type PageMode = 'first' | 'last' | 'all' | 'list';
// Stamp design the API draws, each with its own system logo
export type StampStyle = 'firma' | 'visto_bueno' | 'solo_logo' | 'recibido';

// Stamp geometry: points (1/72") or pixels, and page fractions with a top-left origin
export interface Size {
  w: number;
  h: number;
}

export interface Fraction {
  x: number;
  y: number;
}

export interface PdfRect {
  llx: number;
  lly: number;
  urx: number;
  ury: number;
}

export type StampKind = 'firma' | 'visto_bueno';

export interface UseStampPlacementResult {
  stamp: Size;
  shown: Fraction;
  isDefault: boolean;
  rendered: Size;
  scale: number;
  // Pointer down at (px, py) on the rendered page: starts a drag or places the stamp
  start: (px: number, py: number) => void;
  move: (px: number, py: number) => void;
  end: () => void;
}

// Sample PDFs offered by the position editor, by origin
export interface SampleTemplateGroup {
  label: string;
  templates: TestTemplate[];
}

export interface UseSampleTemplatesResult {
  groups: SampleTemplateGroup[];
  // False when the API can't list them (no admin access, older API)
  available: boolean;
  loadingId: string | null;
  error: string | null;
  // The template's PDF as a picked file (null on failure)
  load: (id: string) => Promise<PickedFile | null>;
}

export interface PositionEditorProps {
  value: Fraction;
  onChange: (value: Fraction) => void;
  style: StampStyle;
  // Logo and «| Firma Digital» the stamp is drawn with
  logo?: StampLogo | null;
  label?: boolean;
  // PDF it opens on
  initialPdf?: Pick<PickedFile, 'name' | 'bytes'> | null;
  // The page takes all the width available, scrolling to the stamp
  fill?: boolean;
}

export interface PositionReadoutProps {
  value: Fraction;
  page: Size;
  stamp: Size;
}

// The logo a stamp is drawn with: image source and size in pixels
export interface StampLogo {
  src: string;
  size: Size;
}

export interface StampPreviewText {
  text: string;
  x: number;
  // Baseline
  y: number;
  size: number;
  bold?: boolean;
  centered?: boolean;
}

// A sample stamp in points, top-left origin
export interface StampPreviewLayout extends Size {
  logo: Size & { x: number; y: number };
  bars: (Size & { x: number; y: number })[];
  texts: StampPreviewText[];
}

export interface StampPreviewProps {
  kind: SystemLogoKind;
  // null: a grey placeholder
  logo: StampLogo | null;
  label: boolean;
  // Pixels per point
  scale: number;
}
