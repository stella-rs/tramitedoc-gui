// Where the agent installers are published
export const AGENT_INSTALL_URL = 'https://sign.stella.org.pe/install.sh';
export const AGENT_WINDOWS_SETUP = 'tramitedoc-agent-setup-windows.exe';

// Example SGD origin shown until the admin types the real one
export const SGD_ORIGIN_PLACEHOLDER = 'https://sgd.entidad.gob.pe';

// Origins the agent must accept (allowed_origins): the SGD and this console, trimmed, without trailing slashes or repeats
export const agentOrigins = (...origins: string[]): string => [...new Set(origins.map((o) => o.trim().replace(/\/+$/, '')).filter(Boolean))].join(',');

// Install commands that allow both origins: Linux/macOS (install.sh) and the Windows installer (/ORIGINS=)
export const agentInstallCommands = (sgdOrigin: string, consoleOrigin: string): { unix: string; windows: string } => {
  const origins = agentOrigins(sgdOrigin || SGD_ORIGIN_PLACEHOLDER, consoleOrigin);
  return { unix: `curl -fsSL ${AGENT_INSTALL_URL} | ORIGINS="${origins}" bash`, windows: `${AGENT_WINDOWS_SETUP} /ORIGINS="${origins}"` };
};
