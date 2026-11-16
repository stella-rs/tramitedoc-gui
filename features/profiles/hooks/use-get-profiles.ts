'use client';

import { useActionQuery } from '@/hooks/use-action-query';
import { getProfilesAction } from '../actions/get-profiles';
import type { ProfileScope, UseGetProfilesResult } from '../types';

export const useGetProfiles = (scope: ProfileScope): UseGetProfilesResult => useActionQuery(() => getProfilesAction(scope), [scope]);
