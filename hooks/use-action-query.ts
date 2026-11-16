'use client';

import { useCallback, useEffect, useRef, useState, type DependencyList } from 'react';
import type { ActionResult } from '@/lib/api/types';
import type { ActionQueryState } from './types';

// Runs a GET-like action on mount and whenever `deps` change; keeps the last data while reloading.
// Feature hooks wrap it (useGetKeys = () => useActionQuery(getKeysAction, []))
export const useActionQuery = <T>(action: () => Promise<ActionResult<T>>, deps: DependencyList): ActionQueryState<T> => {
  const [data, setData] = useState<T | undefined>(undefined);
  const [error, setError] = useState<ActionQueryState<T>['error']>(null);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);
  const actionRef = useRef(action);

  useEffect(() => {
    actionRef.current = action;
  });

  useEffect(() => {
    let active = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- a (re)load starts here
    setLoading(true);
    void actionRef.current().then((result): void => {
      if (!active) return;
      if (result.ok) {
        setData(result.data);
        setError(null);
      } else {
        const { status, message, detail } = result;
        setError({ status, message, detail });
      }
      setLoading(false);
    });
    return (): void => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the caller lists what the action depends on
  }, [...deps, tick]);

  const reload = useCallback((): void => setTick((t) => t + 1), []);
  return { data, error, loading, reload };
};
