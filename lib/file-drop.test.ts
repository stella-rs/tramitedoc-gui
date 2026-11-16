import { describe, expect, it } from 'vitest';
import { describeExtensions, dropRejection, fileExtension, splitDropped } from './file-drop';

describe('file drop rules', () => {
  it('reads extensions case-insensitively', () => {
    expect(fileExtension('Acta.PDF')).toBe('pdf');
    expect(fileExtension('sin-extension')).toBe('');
    expect(fileExtension('.oculto')).toBe('');
  });
  it('splits accepted and rejected files', () => {
    const files = [{ name: 'a.pfx' }, { name: 'b.P12' }, { name: 'c.txt' }];
    expect(splitDropped(files, ['pfx', 'p12'], true)).toEqual({ accepted: [files[0], files[1]], rejected: [files[2]] });
    expect(splitDropped(files, ['pfx', 'p12'], false).accepted).toEqual([files[0]]);
  });
  it('explains a drop with nothing usable', () => {
    expect(describeExtensions(['pdf'])).toBe('.pdf');
    expect(describeExtensions(['pfx', 'p12'])).toBe('.pfx o .p12');
    expect(dropRejection(0, 2, ['png'])).toBe('Solo se aceptan archivos .png.');
    expect(dropRejection(1, 2, ['png'])).toBeNull();
    expect(dropRejection(0, 0, ['png'])).toBeNull();
  });
});
