import { describe, expect, it } from 'vitest';
import type { SystemProfile, TestTemplate } from '@/features/systems/types';
import { builtinSubject, sgdBuiltins, tenantTestPlan } from './tenant-tests';

const tpl = (over: Partial<TestTemplate>): TestTemplate => ({ id: 'x', name: 'x', description: '', pages: 1, size_bytes: 1, ...over });
const templates = [tpl({ id: 'a4-1p' }), tpl({ id: 'sgd-oficio' }), tpl({ id: 'sgd-roto', expect: 'rejected' }), tpl({ id: 's1', source: 'tenant', profile_id: 'p9' }), tpl({ id: 's2', source: 'tenant', stamp_style: 'recibido' })];
const profiles: SystemProfile[] = [{ id: 'p-oficio', key_id: 'k1', name: 'SGD · Oficio' }];

describe('tenantTestPlan', () => {
  it('signs each sample with its linked guide', () => {
    expect(tenantTestPlan(templates, false, profiles).map((r) => r.testCase)).toEqual([
      { template: 's1', source: 'tenant', profileId: 'p9', stampStyle: null },
      { template: 's2', source: 'tenant', profileId: null, stampStyle: 'recibido' },
    ]);
  });

  it('optionally adds the bundled SGD templates, without the negative case', () => {
    expect(sgdBuiltins(templates).map((t) => t.id)).toEqual(['sgd-oficio']);
    expect(tenantTestPlan(templates, true, profiles).map((r) => r.testCase.template)).toEqual(['s1', 's2', 'sgd-oficio']);
  });
});

describe('builtinSubject', () => {
  it('uses the profile made from the SGD preset, else no profile', () => {
    expect(builtinSubject('sgd-oficio', profiles)).toEqual({ profileId: 'p-oficio', stampStyle: null });
    expect(builtinSubject('sgd-carta', profiles)).toEqual({ profileId: null, stampStyle: 'firma' });
  });
});
