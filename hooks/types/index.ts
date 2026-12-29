import type { ApiFailure } from '@/lib/api/types';

// State of a GET-like action loaded by useActionQuery
export interface ActionQueryState<T> {
  data: T | undefined;
  error: ApiFailure | null;
  loading: boolean;
  reload: () => void;
}

// Tab of a detail page kept in the URL hash (useHashTab)
export interface HashTabState<T extends string> {
  tab: T;
  setTab: (tab: T) => void;
}

export type ViewMode = 'list' | 'cards';

export interface ViewModeState {
  mode: ViewMode;
  setMode: (mode: ViewMode) => void;
}
