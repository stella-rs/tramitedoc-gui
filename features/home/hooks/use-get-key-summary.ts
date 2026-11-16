'use client';

import { useActionQuery } from '@/hooks/use-action-query';
import type { ActionQueryState } from '@/hooks/types';
import { getKeySummaryAction } from '../actions/get-key-summary';
import type { HomeKeyList } from '../types';

export const useGetKeySummary = (): ActionQueryState<HomeKeyList> => useActionQuery(getKeySummaryAction, []);
