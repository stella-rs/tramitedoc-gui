import { Loader2 } from 'lucide-react';
import type { JSX } from 'react';
import type { StatTextProps } from '../types';

// Main figure of a stat card
export const StatBig = ({ children }: StatTextProps): JSX.Element => <p className="text-3xl leading-none font-semibold tracking-tight tabular-nums">{children}</p>;

// Caption under a stat card figure
export const StatSmall = ({ children }: StatTextProps): JSX.Element => <p className="text-xs leading-5 text-muted-foreground">{children}</p>;

// Loading figure
export const StatSpinner = (): JSX.Element => <Loader2 size={18} className="animate-spin text-brand" />;
