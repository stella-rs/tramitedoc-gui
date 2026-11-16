'use client';

import { useActionQuery } from '@/hooks/use-action-query';
import type { ActionQueryState } from '@/hooks/types';
import { getKeysAction } from '../actions/get-keys';
import type { ApiKeyList } from '../types';

export const useGetKeys = (): ActionQueryState<ApiKeyList> => useActionQuery(getKeysAction, []);
