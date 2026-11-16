import { describe, expect, it } from 'vitest';
import { countByScope, systemProfileRows } from './system-profiles';

describe('systemProfileRows', () => {
  it('keeps the system and global profiles, own first, with their stamp style', () => {
    const rows = systemProfileRows(
      [
        { id: 'g', key_id: null, name: 'Global', visto_bueno: true },
        { id: 'x', key_id: 'other', name: 'Ajeno' },
        { id: 'o', key_id: 'k1', name: 'Propio', stamp_style: 'recibido', signature_level: 'B', page_mode: 'list', pages: [1, 3], cargo: 'Mesa de partes' },
      ],
      'k1',
    );
    expect(rows.map((r) => [r.profile.id, r.scope, r.stampLabel])).toEqual([
      ['o', 'propio', 'Recibido'],
      ['g', 'global', 'Visto bueno'],
    ]);
    expect(rows[0].detail).toBe('Nivel B · Páginas 1, 3 · Mesa de partes');
    expect(rows[1].detail).toBe('');
    expect(countByScope(rows)).toEqual({ propio: 1, global: 1 });
  });
});
