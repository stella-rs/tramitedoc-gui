import type { ValidateSource } from '../types';

// The user's pick, else the agent while it is connected; disconnected, the server when there is an admin session (web default)
export const resolveValidateSource = (picked: ValidateSource | null, agentConnected: boolean, serverAvailable: boolean): ValidateSource => picked ?? (agentConnected || !serverAvailable ? 'agent' : 'server');
