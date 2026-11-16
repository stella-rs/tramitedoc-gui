'use client';

import { useActionQuery } from '@/hooks/use-action-query';
import type { ActionQueryState } from '@/hooks/types';
import { getProfilesAction } from '../actions/get-profiles';
import type { SystemProfileList } from '../types';

export const useGetProfiles = (): ActionQueryState<SystemProfileList> => useActionQuery(getProfilesAction, []);
