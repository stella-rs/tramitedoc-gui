import { describe, expect, it } from 'vitest';
import { EMPTY_FILTERS, auditParams } from './audit-filters';

const page = { limit: 50, offset: 100 };

describe('auditParams', () => {
  it('asks for everything by default', () => {
    expect(auditParams({ ...page, filters: EMPTY_FILTERS })).toEqual({ limit: 50, offset: 100, kind: 'all' });
  });

  it('sends only the filters in use', () => {
    expect(auditParams({ ...page, filters: { text: ' juan ', status: 'error', action: 'key.create', kind: 'event', tenant: 't1' } })).toEqual({ ...page, kind: 'event', tenant_id: 't1', action: 'key.create', success: 'false', q: 'juan' });
    expect(auditParams({ ...page, filters: { ...EMPTY_FILTERS, status: 'ok', text: '  ' } })).toEqual({ ...page, kind: 'all', success: 'true' });
  });
});
