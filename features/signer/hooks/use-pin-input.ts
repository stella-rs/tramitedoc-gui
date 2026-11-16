'use client';

import { useState } from 'react';
import type { PinInput } from '../types';

// PIN field of the PIN dialog: cleared after confirming or cancelling
export const usePinInput = (onConfirm: (pin: string) => void, onCancel: () => void): PinInput => {
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);

  const confirm = (): void => {
    if (!pin) return;
    onConfirm(pin);
    setPin('');
  };

  const cancel = (): void => {
    setPin('');
    setShowPin(false);
    onCancel();
  };

  return { pin, setPin, showPin, toggleShowPin: (): void => setShowPin((v) => !v), confirm, cancel };
};
