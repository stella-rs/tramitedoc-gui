import type { PickedFile } from '@/lib/types';
import type { Dispatch, SetStateAction } from 'react';
import type { CertError, Certificate, SignRequest } from '@/features/agent/types';

// Firma Digital or Visto Bueno: each mode starts with a clean signer
export type SignerMode = 'firma' | 'visto_bueno';

// Quick (defaults) or advanced (pages and stamp position) signing
export type SignerTab = 'quick' | 'advanced';

export type PageMode = 'all' | 'first' | 'last' | 'list';

// Stamp position as fractions of the page (0 = not chosen)
export interface StampPos {
  x: number;
  y: number;
}

// Box drawn while picking the stamp position, in CSS pixels
export interface StampSize {
  w: number;
  h: number;
}

// A PDF the agent can read: `path` is what `local_path` expects
export interface AgentPdf {
  name: string;
  bytes: Uint8Array;
  path: string;
}

export interface UseAgentPdfResult {
  file: AgentPdf | null;
  preparing: boolean;
  error: string | null;
  // Opens the picker, or uses `given` (a dropped file)
  pick: (given?: PickedFile) => Promise<AgentPdf | null>;
  // A drop that brought no usable file
  reject: (message: string) => void;
  clear: () => void;
}

// Everything a sign_document request needs besides the UI choices
export interface SignRequestContext {
  localPath: string;
  filename: string;
  certificateId: string;
  pin?: string;
  requiresPin: boolean;
  ciudad: string;
  cargo: string;
  logoUrl: string;
  clientName: string;
  clientVersion: string;
}

// The UI choices that shape a sign_document request
export interface SignChoices {
  mode: SignerMode;
  tab: SignerTab;
  motivo: string;
  lugar: string;
  pageMode: PageMode;
  selectedPages: number[];
  stampPos: StampPos;
}

export interface UseSignerStateOptions {
  mode: SignerMode;
  isUnix: boolean;
  certificates: Certificate[];
  signDocument: (request: SignRequest) => void;
  localPath: string;
  filename: string;
  ciudad?: string;
  cargo?: string;
  defaultTab?: SignerTab;
  defaultPageMode?: PageMode;
  logoUrl?: string;
}

export interface SignerState {
  activeTab: SignerTab;
  setActiveTab: (tab: SignerTab) => void;
  selectedCertId: string;
  setSelectedCertId: (id: string) => void;
  effectiveSelectedCertId: string;
  lugar: string;
  setLugar: (value: string) => void;
  motivo: string;
  setMotivo: (value: string) => void;
  pageMode: PageMode;
  setPageMode: (mode: PageMode) => void;
  stampPos: StampPos;
  setStampPos: (pos: StampPos) => void;
  isPickingPos: boolean;
  setIsPickingPos: Dispatch<SetStateAction<boolean>>;
  pdfPageCount: number;
  setPdfPageCount: (count: number) => void;
  selectedPages: number[];
  togglePage: (page: number) => void;
  showPinModal: boolean;
  setShowPinModal: (open: boolean) => void;
  handleSign: () => void;
  handlePinConfirm: (pin: string) => void;
  resetState: () => void;
}

// Outcome of saving the signed PDF (desktop shows where it went)
export interface SaveMessage {
  ok: boolean;
  text: string;
}

export interface CertificateListState {
  certificates: Certificate[];
  selectedCertId: string;
  onSelectCert: (id: string) => void;
  isListing: boolean;
  error: CertError | null;
  onRefresh: () => void;
}

// What SignerView renders, prepared by useSignerView
export interface SignerViewModel {
  isConnected: boolean;
  signingStatus: 'idle' | 'signing' | 'success' | 'error';
  signErrorMessage?: string;
  pdf: UseAgentPdfResult;
  state: SignerState;
  localPath: string;
  filename: string;
  viewerBytes: Uint8Array | null;
  signedBytes: Uint8Array | null;
  saveMessage: SaveMessage | null;
  stampSize: StampSize;
  isFormValid: boolean;
  certList: CertificateListState;
  signLabel: string;
  handlePickFile: (given?: PickedFile) => Promise<void>;
  handleSave: () => Promise<void>;
  handleAccept: () => void;
  handlePositionSelected: (x: number, y: number) => void;
  resetSigningStatus: () => void;
}

export interface SignPageModel {
  mode: SignerMode;
  setMode: (mode: SignerMode) => void;
}

export interface SignerContentProps {
  mode: SignerMode;
  view: SignerViewModel;
}

export interface SignerViewProps {
  mode: SignerMode;
}

export interface SignerTabSelectorProps {
  mode: SignerMode;
  activeTab: SignerTab;
  onChange: (tab: SignerTab) => void;
}

export interface CertificateListProps extends CertificateListState {
  // Taller list in quick mode (no advanced options below it)
  tall?: boolean;
}

export interface CertificateItemProps {
  cert: Certificate;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

export interface CertificateSearch {
  search: string;
  setSearch: (value: string) => void;
  filtered: Certificate[];
}

export interface MotivoSelectProps {
  value: string;
  onChange: (value: string) => void;
}

export interface PinModalProps {
  isOpen: boolean;
  onConfirm: (pin: string) => void;
  onCancel: () => void;
}

export interface PinInput {
  pin: string;
  setPin: (value: string) => void;
  showPin: boolean;
  toggleShowPin: () => void;
  confirm: () => void;
  cancel: () => void;
}

export interface AdvancedOptionsProps {
  pdfPageCount: number;
  pageMode: PageMode;
  onPageModeChange: (mode: PageMode) => void;
  selectedPages: number[];
  onTogglePage: (page: number) => void;
  stampPos: StampPos;
  onClearStamp: () => void;
  isPickingPos: boolean;
  onTogglePickingPos: () => void;
  // Only "first" page and no position picking (documents with a fixed layout)
  isRestricted?: boolean;
}

export interface SigningErrorProps {
  message?: string;
}
