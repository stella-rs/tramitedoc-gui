'use client';

import { useActionQuery } from '@/hooks/use-action-query';
import type { ActionQueryState } from '@/hooks/types';
import { getTestTemplatesAction } from '../actions/get-test-templates';
import type { TestTemplateList } from '../types';

export const useGetTestTemplates = (): ActionQueryState<TestTemplateList> => useActionQuery(getTestTemplatesAction, []);
