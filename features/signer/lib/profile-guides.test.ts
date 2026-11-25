import { describe, expect, it } from 'vitest';
import { profileGuideOptions } from './profile-guides';

describe('profileGuideOptions', () => {
  it('lists globals first, then each entity SGD, labelled', () => {
    const labels: Record<string, string> = { k1: 'SGD de Huamanga', k2: 'SGD de GORE Ayacucho' };
    const options = profileGuideOptions(
      [
        { id: 'a', key_id: 'k1', name: 'Oficio' },
        { id: 'b', key_id: null, name: 'Recibido' },
        { id: 'c', key_id: 'k2', name: 'Carta' },
        { id: 'd', key_id: null, name: 'Firma' },
      ],
      (k) => labels[k],
    );
    expect(options.map((o) => o.label)).toEqual(['Firma · Global', 'Recibido · Global', 'Carta · SGD de GORE Ayacucho', 'Oficio · SGD de Huamanga']);
    expect(options[0].global).toBe(true);
  });
});
