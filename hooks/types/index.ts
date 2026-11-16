import type { ApiFailure } from '@/lib/api/types';

// State of a GET-like action loaded by useActionQuery
export interface ActionQueryState<T> {
  data: T | undefined;
  error: ApiFailure | null;
  loading: boolean;
  reload: () => void;
}
