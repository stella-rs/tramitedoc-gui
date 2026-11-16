import type { TestTemplate } from '@/features/systems/types';
import type { SampleTemplateGroup } from '../types';

// Usable sample PDFs grouped for the picker: the SGD's real templates, then the synthetic ones; damaged files are left out
export const sampleTemplateGroups = (templates: TestTemplate[]): SampleTemplateGroup[] => {
  const usable = templates.filter((t) => t.expect !== 'rejected');
  const sgd = usable.filter((t) => t.id.startsWith('sgd-'));
  const other = usable.filter((t) => !t.id.startsWith('sgd-'));
  return [
    { label: 'Plantillas del SGD', templates: sgd },
    { label: 'PDF de prueba', templates: other },
  ].filter((g) => g.templates.length > 0);
};
