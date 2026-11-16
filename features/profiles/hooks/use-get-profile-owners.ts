'use client';

import { useActionQuery } from '@/hooks/use-action-query';
import { getProfileOwnersAction } from '../actions/get-profile-owners';
import type { UseGetProfileOwnersResult } from '../types';

export const useGetProfileOwners = (): UseGetProfileOwnersResult => useActionQuery(getProfileOwnersAction, []);
