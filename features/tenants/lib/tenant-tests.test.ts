import { describe, expect, it } from 'vitest';
import type { TestTemplate } from '@/features/systems/types';
import type { DocumentType } from '../types';
import { sgdBuiltins, tenantTestPlan, testsVersion } from './tenant-tests';

const tpl = (over: Partial<TestTemplate>): TestTemplate => ({ id: 'x', name: 'x', description: '', pages: 1, size_bytes: 1, ...over });
const templates = [tpl({ id: 'a4-1p' }), tpl({ id: 'sgd-oficio' }), tpl({ id: 'sgd-roto', expect: 'rejected' }), tpl({ id: 's1', source: 'tenant' }), tpl({ id: 's2', source: 'tenant', stamp_style: 'recibido' }), tpl({ id: 'OFI', source: 'doc_type', pages: null, stamp_style: 'visto_bueno' })];

describe('tenantTestPlan', () => {
  it('signs each template of the entity with its stamp', () => {
    expect(tenantTestPlan(templates, false).map((r) => r.testCase)).toEqual([
      { template: 's1', source: 'tenant', stampStyle: 'firma' },
      { template: 's2', source: 'tenant', stampStyle: 'recibido' },
      { template: 'OFI', source: 'doc_type', stampStyle: 'visto_bueno' },
    ]);
  });

  it('optionally adds the bundled SGD templates, without the negative case', () => {
    expect(sgdBuiltins(templates).map((t) => t.id)).toEqual(['sgd-oficio']);
    expect(tenantTestPlan(templates, true).map((r) => r.testCase.template)).toEqual(['s1', 's2', 'OFI', 'sgd-oficio']);
  });
});

describe('testsVersion', () => {
  it('changes with the guide and the template of a type', () => {
    const type = { code: 'OFI', name: 'Oficio', template: { sha256: 'a' }, guide: null } as DocumentType;
    const base = testsVersion([type], []);
    expect(testsVersion([{ ...type }], [])).toBe(base);
    expect(testsVersion([{ ...type, guide: { stamp_style: 'recibido' } }], [])).not.toBe(base);
    expect(testsVersion([{ ...type, template: null }], [])).not.toBe(base);
  });
});
