'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState, type JSX } from 'react';

export const Probe = (): JSX.Element => {
  const path = usePathname();
  const [spa, setSpa] = useState('?');
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setSpa(String(!!(window as unknown as { __spa?: boolean }).__spa)), []);
  return (
    <p id="probe">
      PATH={path} SPA={spa}
    </p>
  );
};
