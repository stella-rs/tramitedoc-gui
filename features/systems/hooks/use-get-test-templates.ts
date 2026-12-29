'use client';

import { useActionQuery } from '@/hooks/use-action-query';
import type { ActionQueryState } from '@/hooks/types';
import { getTestTemplatesAction } from '../actions/get-test-templates';
import type { TestTemplateList } from '../types';

// Bundled templates; with an entity (UUID or slug), also its templates and test certificates; a new `version` loads them again
export const useGetTestTemplates = (tenant?: string | null, version?: string): ActionQueryState<TestTemplateList> => useActionQuery(() => getTestTemplatesAction(tenant ?? undefined), [tenant, version]);
