import { describe, expect, it } from 'vitest';
import { agentInstallCommands, agentOrigins } from './install-commands';

describe('agent install commands', () => {
  it('joins the SGD and console origins without trailing slashes or repeats', () => {
    expect(agentOrigins('https://sgd.gob.pe/', ' https://consola.gob.pe ', 'https://sgd.gob.pe')).toBe('https://sgd.gob.pe,https://consola.gob.pe');
  });

  it('builds the install.sh and Windows commands', () => {
    expect(agentInstallCommands('https://sgd.gob.pe', 'https://consola.gob.pe')).toEqual({
      unix: 'curl -fsSL https://sign.stella.org.pe/install.sh | ORIGINS="https://sgd.gob.pe,https://consola.gob.pe" bash',
      windows: 'tramitedoc-agent-setup-windows.exe /ORIGINS="https://sgd.gob.pe,https://consola.gob.pe"',
    });
  });

  it('uses a placeholder until the SGD origin is known', () => {
    expect(agentInstallCommands('', 'http://localhost:1420').unix).toContain('ORIGINS="https://sgd.entidad.gob.pe,http://localhost:1420"');
  });
});
