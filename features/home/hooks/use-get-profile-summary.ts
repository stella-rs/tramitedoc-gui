'use client';

import { useActionQuery } from '@/hooks/use-action-query';
import type { ActionQueryState } from '@/hooks/types';
import { getProfileSummaryAction } from '../actions/get-profile-summary';
import type { HomeProfileList } from '../types';

export const useGetProfileSummary = (): ActionQueryState<HomeProfileList> => useActionQuery(getProfileSummaryAction, []);
