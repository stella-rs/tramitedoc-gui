'use client';

import { useCallback, useState } from 'react';
import type { SgdPreset, SgdPresetResult, UseCreateSgdProfilesResult } from '../types';
import { useCreateProfile } from './use-create-profile';

// Creates the chosen SGD presets for one owner, keeping each one's outcome
export const useCreateSgdProfiles = (): UseCreateSgdProfilesResult => {
  const createProfile = useCreateProfile();
  const [creating, setCreating] = useState(false);
  const [results, setResults] = useState<SgdPresetResult[]>([]);

  const create = useCallback(
    async (presets: SgdPreset[], keyId: string | null): Promise<number> => {
      setCreating(true);
      setResults([]);
      let created = 0;
      // One at a time: a handful of requests, and the list fills in order
      for (const preset of presets) {
        const error = await createProfile(preset.build(keyId));
        if (!error) created += 1;
        setResults((cur) => [...cur, { name: preset.name, error }]);
      }
      setCreating(false);
      return created;
    },
    [createProfile],
  );

  const reset = useCallback((): void => setResults([]), []);

  return { creating, results, create, reset };
};
