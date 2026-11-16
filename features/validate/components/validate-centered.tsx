import type { JSX } from 'react';
import type { ValidateCenteredProps } from '../types';

// Centered state (loading, empty, error) of the validation panel
export const ValidateCentered = ({ children }: ValidateCenteredProps): JSX.Element => <div className="flex h-full flex-col items-center justify-center space-y-4 py-10 text-center">{children}</div>;
