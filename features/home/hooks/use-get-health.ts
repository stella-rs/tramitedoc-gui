'use client';

import { useActionQuery } from '@/hooks/use-action-query';
import type { ActionQueryState } from '@/hooks/types';
import { getHealthAction } from '../actions/get-health';
import type { Health } from '../types';

export const useGetHealth = (): ActionQueryState<Health> => useActionQuery(getHealthAction, []);
