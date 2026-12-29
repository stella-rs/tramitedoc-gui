'use client';

import type { ActionQueryState } from '@/hooks/types';
import { useActionQuery } from '@/hooks/use-action-query';
import { getTemplateAction } from '../actions/get-template';
import type { TemplateFile } from '../types';

// A type's .docx with its metadata (also an orphan's); a new `version` (its sha256) loads it again
export const useGetTemplate = (ref: string, code: string, version?: string): ActionQueryState<TemplateFile> => useActionQuery<TemplateFile>(() => getTemplateAction(ref, code), [ref, code, version]);
