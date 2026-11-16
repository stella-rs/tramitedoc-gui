import { describe, expect, it } from 'vitest';
import type { TestTemplate } from '@/features/systems/types';
import { sampleTemplateGroups } from './sample-templates';

const t = (id: string, expect?: 'signed' | 'rejected'): TestTemplate => ({ id, name: id, description: '', pages: 1, size_bytes: 1, expect });

describe('sample templates', () => {
  it('puts SGD templates first and drops the damaged ones', () => {
    const groups = sampleTemplateGroups([t('a4-1p'), t('sgd-oficio'), t('broken-xref', 'rejected'), t('sgd-carta', 'signed')]);
    expect(groups.map((g) => [g.label, g.templates.map((x) => x.id)])).toEqual([
      ['Plantillas del SGD', ['sgd-oficio', 'sgd-carta']],
      ['PDF de prueba', ['a4-1p']],
    ]);
  });
  it('omits empty groups', () => {
    expect(sampleTemplateGroups([t('a4-1p')]).map((g) => g.label)).toEqual(['PDF de prueba']);
  });
});
