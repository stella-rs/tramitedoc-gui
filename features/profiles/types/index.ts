import type { PickedFile } from '@/lib/types';
import type { TestTemplate } from '@/features/systems/types';
import type { ApiFailure } from '@/lib/api/types';
import type { ActionQueryState } from '@/hooks/types';

export type SignatureLevel = 'B' | 'T' | 'LT';
export type PageMode = 'first' | 'last' | 'all' | 'list';
// Stamp design the API draws, each with its own system logo
export type StampStyle = 'firma' | 'visto_bueno' | 'solo_logo' | 'recibido';

// As tramitedoc-api returns it (GET /api/admin/profiles)
export interface SigningProfile {
  id: string;
  // null = global profile (every system can use it)
  key_id: string | null;
  name: string;
  signature_level: SignatureLevel;
  tsa_url: string;
  reason: string;
  cargo: string;
  lugar: string;
  page_mode: PageMode;
  pages: number[];
  // Top-left corner of the stamp, fraction of the width (0 = default)
  stamp_x: number;
  // Top-left corner of the stamp, fraction of the height from the top (0 = default)
  stamp_y: number;
  // Mirrors stamp_style === 'visto_bueno'
  visto_bueno: boolean;
  // Absent in an older API: derive it from visto_bueno (profileStampStyle)
  stamp_style?: StampStyle;
  logo_url: string;
  created_at: string;
  updated_at: string;
}

export type ProfileInput = Omit<SigningProfile, 'id' | 'created_at' | 'updated_at' | 'stamp_style'> & { stamp_style: StampStyle };
export type ProfileUpdate = Partial<ProfileInput>;

export interface ProfileList {
  profiles: SigningProfile[];
  total: number;
}

// List filter: a key id, "global", or every profile (undefined)
export type ProfileScope = string | undefined;

// A system (API key) as the profiles module needs it: owner select and names in the table
// A profile's owner is still a key (key_id); the console names it after its entity ("SGD de <entidad>")
export interface ProfileOwner {
  id: string;
  name: string;
  is_active: boolean;
  // Entity of the key; absent = no entity (global Zitadel)
  tenant_id?: string;
}

export interface ProfileOwnerList {
  keys: ProfileOwner[];
  total: number;
}

export type ProfileErrors = Partial<Record<keyof ProfileInput, string>>;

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

// One row of the Firma Perú equivalence table
export interface FirmaPeruRow {
  param: string;
  field: string;
  value: string;
  note?: string;
}

export interface UnsupportedParam {
  param: string;
  note: string;
}

// `profile` = edit; `{ keyId }` = create (with the system preselected)
export type EditorTarget = { profile: SigningProfile } | { keyId: string | null } | null;

// The page shown in the position editor, for the Firma Perú panel
export interface EditorPage {
  size: Size;
  count: number;
}

// Hooks
export type UseGetProfilesResult = ActionQueryState<ProfileList>;
export type UseGetProfileOwnersResult = ActionQueryState<ProfileOwnerList>;

export interface UseDeleteProfileResult {
  // Resolves with an error message, or null when deleted
  remove: (id: string) => Promise<string | null>;
}

export interface ProfileRow {
  profile: SigningProfile;
  // System name, or null for a global profile; the id when the system is unknown
  owner: string | null;
  ownerKnown: boolean;
  kind: string;
  pages: string;
  position: string;
  // Thumbnail: the template's first page (when the profile has one) and the stamp box
  thumb: { bytes: Uint8Array | null; loading: boolean; box: StampBox };
}

export interface UseProfilesPageResult {
  // "" = all, "global" = globals only, uuid = one system
  scope: string;
  setScope: (scope: string) => void;
  owners: ProfileOwner[];
  rows: ProfileRow[];
  total: number | null;
  loading: boolean;
  initialLoading: boolean;
  error: ApiFailure | null;
  reload: () => void;
  editor: EditorTarget;
  openCreate: () => void;
  openEdit: (profile: SigningProfile) => void;
  closeEditor: () => void;
  deleting: SigningProfile | null;
  askDelete: (profile: SigningProfile | null) => void;
  confirmDelete: () => Promise<string | null>;
  // Profiles as listed (to skip SGD presets that already exist)
  profiles: SigningProfile[];
  presetsOpen: boolean;
  setPresetsOpen: (open: boolean) => void;
}

export interface UseProfileEditorResult {
  form: ProfileInput;
  errors: ProfileErrors;
  error: string | null;
  busy: boolean;
  editing: SigningProfile | null;
  page: EditorPage;
  firmaPeru: FirmaPeruRow[];
  patch: (patch: Partial<ProfileInput>) => void;
  onPageSize: (size: Size, count: number) => void;
  submit: () => Promise<void>;
}

export interface UsePagesFieldResult {
  text: string;
  error: string | null;
  change: (text: string) => void;
}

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

// Components
export interface ProfileEditorDialogProps {
  target: EditorTarget;
  owners: ProfileOwner[];
  onClose: () => void;
  onSaved: () => void;
}

export interface ProfileFieldsProps {
  value: ProfileInput;
  onChange: (patch: Partial<ProfileInput>) => void;
  errors: ProfileErrors;
  owners: ProfileOwner[];
}

export interface FirmaPeruPanelProps {
  rows: FirmaPeruRow[];
}

// Stamp rectangle on the page, as fractions with a top-left origin
export interface StampBox {
  x: number;
  y: number;
  w: number;
  h: number;
  // The engine's default corner (no position in the profile)
  isDefault: boolean;
}

export interface ProfileThumbnailProps {
  // Page 1 of the profile's template; null = blank A4
  bytes: Uint8Array | null;
  loading: boolean;
  box: StampBox;
  label: string;
}

// A ready-made profile for the SGD's documents
export interface SgdPreset {
  id: string;
  name: string;
  description: string;
  // Template it was measured on (sample PDF to check it)
  template: string;
  build: (keyId: string | null) => ProfileInput;
}

export interface SgdPresetResult {
  name: string;
  error: string | null;
}

export interface UseCreateSgdProfilesResult {
  creating: boolean;
  results: SgdPresetResult[];
  // Creates the presets one by one; resolves with how many were created
  create: (presets: SgdPreset[], keyId: string | null) => Promise<number>;
  reset: () => void;
}

export interface SgdPresetsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  owners: ProfileOwner[];
  // Profiles already stored, to skip duplicates
  existing: Pick<SigningProfile, 'name' | 'key_id'>[];
  // System chosen beforehand (the list filter); null = global
  defaultKeyId: string | null;
  onCreated: () => void;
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
  vistoBueno: boolean;
  // Size of the page shown (for the Firma Perú panel)
  onPageSize?: (size: Size, pageCount: number) => void;
  // Bundled template loaded when the editor opens (e.g. the SGD one the profile was made for)
  initialTemplate?: string | null;
}

export interface PositionReadoutProps {
  value: Fraction;
  page: Size;
  stamp: Size;
}
