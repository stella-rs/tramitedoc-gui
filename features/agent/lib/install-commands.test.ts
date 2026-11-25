import { describe, expect, it } from 'vitest';
import { agentInstallCommands, agentOrigins, isOrigin } from './install-commands';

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

  it('gives no command until a real SGD origin is typed', () => {
    expect(agentInstallCommands('', 'http://localhost:1420')).toBeNull();
    expect(agentInstallCommands('sgd.gob.pe', 'http://localhost:1420')).toBeNull();
    expect(agentInstallCommands('https://sgd.gob.pe/tracking', 'http://localhost:1420')).toBeNull();
  });

  it('accepts only scheme + host (+ port)', () => {
    expect(isOrigin('https://sgd.redorange.net.pe')).toBe(true);
    expect(isOrigin('http://localhost:3000/')).toBe(true);
    expect(isOrigin('https://sgd.gob.pe/x')).toBe(false);
  });
});
