import { SGD_PRESETS } from '@/features/profiles/lib/sgd-presets';
import { sampleSubject } from '@/features/systems/lib/test-sign-body';
import type { SystemProfile, TestCase, TestSubject, TestTemplate } from '@/features/systems/types';

// Bundled SGD templates worth signing as the entity (the damaged negative case is left out)
export const sgdBuiltins = (templates: TestTemplate[]): TestTemplate[] => templates.filter((t) => t.source !== 'tenant' && t.id.startsWith('sgd-') && t.expect !== 'rejected');

export const tenantSamples = (templates: TestTemplate[]): TestTemplate[] => templates.filter((t) => t.source === 'tenant');

// A bundled SGD template signs with the system's profile created from its SGD preset (same name), else without profile
export const builtinSubject = (templateId: string, profiles: SystemProfile[]): TestSubject => {
  const preset = SGD_PRESETS.find((p) => p.template === templateId);
  const profile = preset && profiles.find((p) => p.name.trim().toLowerCase() === preset.name.toLowerCase());
  return profile ? { profileId: profile.id, stampStyle: null } : { profileId: null, stampStyle: 'firma' };
};

// What "Ejecutar" signs: every entity sample with its linked guide, then (optionally) the bundled SGD templates
export const tenantTestPlan = (templates: TestTemplate[], includeBuiltin: boolean, profiles: SystemProfile[]): { template: TestTemplate; testCase: TestCase }[] => [
  ...tenantSamples(templates).map((t) => ({ template: t, testCase: { template: t.id, source: 'tenant' as const, ...sampleSubject(t) } })),
  ...(includeBuiltin ? sgdBuiltins(templates).map((t) => ({ template: t, testCase: { template: t.id, source: 'builtin' as const, ...builtinSubject(t.id, profiles) } })) : []),
];
