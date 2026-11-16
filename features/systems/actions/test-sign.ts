import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { TestSignInput, TestSignResult } from '../types';

// POST /api/admin/keys/{id}/test-sign: signs a bundled template as this system (test certificate) and validates it
export const testSignAction = (id: string, input: TestSignInput): Promise<ActionResult<TestSignResult>> => apiRequest<TestSignResult>(`/api/admin/keys/${enc(id)}/test-sign`, { method: 'POST', body: input });
