import { guideStyle, isTenantTemplate } from '@/features/systems/lib/test-sign-body';
import type { TestCase, TestTemplate } from '@/features/systems/types';
import type { DocumentType, TenantSample } from '../types';

// Bundled SGD templates worth signing as the entity (the damaged negative case is left out)
export const sgdBuiltins = (templates: TestTemplate[]): TestTemplate[] => templates.filter((t) => !isTenantTemplate(t) && t.id.startsWith('sgd-') && t.expect !== 'rejected');

// The entity's document types with .docx, then its test PDFs without type
export const tenantTemplates = (templates: TestTemplate[]): TestTemplate[] => templates.filter(isTenantTemplate);

// What "Ejecutar" signs: every template of the entity with its stamp, then (optionally) the bundled SGD templates
export const tenantTestPlan = (templates: TestTemplate[], includeBuiltin: boolean): { template: TestTemplate; testCase: TestCase }[] => [
  ...tenantTemplates(templates).map((t) => ({ template: t, testCase: { template: t.id, source: t.source, stampStyle: guideStyle(t) } })),
  ...(includeBuiltin ? sgdBuiltins(templates).map((t) => ({ template: t, testCase: { template: t.id, source: 'builtin' as const, stampStyle: guideStyle(t) } })) : []),
];

// Changes whenever what the tests sign does: a template, a type's PDF or stamp or an old test PDF
export const testsVersion = (types: DocumentType[], samples: TenantSample[]): string => JSON.stringify([types.map((t) => [t.code, t.name, t.template?.sha256, t.pdf?.sha256, t.guide?.stamp_style]), samples.map((s) => s.id)]);
