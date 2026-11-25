// Where the agent installers are published
export const AGENT_INSTALL_URL = 'https://sign.stella.org.pe/install.sh';
export const AGENT_WINDOWS_SETUP = 'tramitedoc-agent-setup-windows.exe';

// Example SGD origin, only as the input placeholder: never copied into a command (it would replace the real policy)
export const SGD_ORIGIN_PLACEHOLDER = 'https://sgd.entidad.gob.pe';

// Origins the agent must accept (allowed_origins): the SGD and this console, trimmed, without trailing slashes or repeats
export const agentOrigins = (...origins: string[]): string => [...new Set(origins.map((o) => o.trim().replace(/\/+$/, '')).filter(Boolean))].join(',');

// A full http(s) origin typed by the admin (scheme + host, optional port, nothing else)
export const isOrigin = (value: string): boolean => /^https?:\/\/[a-z0-9.-]+(:\d+)?\/?$/i.test(value.trim());

// Install commands that allow both origins: Linux/macOS (install.sh) and the Windows installer (/ORIGINS=); null until the SGD origin is valid
export const agentInstallCommands = (sgdOrigin: string, consoleOrigin: string): { unix: string; windows: string } | null => {
  if (!isOrigin(sgdOrigin)) return null;
  const origins = agentOrigins(sgdOrigin, consoleOrigin);
  return { unix: `curl -fsSL ${AGENT_INSTALL_URL} | ORIGINS="${origins}" bash`, windows: `${AGENT_WINDOWS_SETUP} /ORIGINS="${origins}"` };
};
