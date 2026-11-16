'use client';

import type { JSX } from 'react';
import { ValidateView } from './validate-view';

// Validar page: the validation panel, full height
export const ValidatePage = (): JSX.Element => (
  <div className="h-full min-h-[480px]">
    <ValidateView />
  </div>
);
