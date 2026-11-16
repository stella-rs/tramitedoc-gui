import type { JSX } from 'react';
import type { HomeIconProps } from '../types';

// Duotone line icons for the home page: the stroke takes currentColor and the fill a translucent tint of it

const Svg = ({ size = 22, className, children }: HomeIconProps & { children: React.ReactNode }): JSX.Element => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
    {children}
  </svg>
);

const TINT = { fill: 'currentColor', fillOpacity: 0.16, stroke: 'none' } as const;

// API: stacked server racks with a live signal
export const ApiIcon = (p: HomeIconProps): JSX.Element => (
  <Svg {...p}>
    <rect x="3.5" y="4" width="17" height="6.5" rx="2" {...TINT} />
    <rect x="3.5" y="4" width="17" height="6.5" rx="2" />
    <rect x="3.5" y="13.5" width="17" height="6.5" rx="2" />
    <path d="M7 7.25h.01M7 16.75h.01M11 7.25h6M11 16.75h3" />
  </Svg>
);

// Local agent: a laptop with a pulse on screen
export const AgentIcon = (p: HomeIconProps): JSX.Element => (
  <Svg {...p}>
    <rect x="4.5" y="5" width="15" height="10.5" rx="1.5" {...TINT} />
    <rect x="4.5" y="5" width="15" height="10.5" rx="1.5" />
    <path d="M2.5 19h19M7.5 10.5h2l1.25-2.5 2 5 1.25-2.5h2.5" />
  </Svg>
);

// Systems: a hub with three connected clients
export const SystemsIcon = (p: HomeIconProps): JSX.Element => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="3.25" {...TINT} />
    <circle cx="12" cy="12" r="3.25" />
    <circle cx="5" cy="5.5" r="1.75" />
    <circle cx="19" cy="5.5" r="1.75" />
    <circle cx="12" cy="20.25" r="1.75" />
    <path d="M6.4 6.8 9.6 9.9M17.6 6.8l-3.2 3.1M12 15.25v3.25" />
  </Svg>
);

// Certificates: a certificate sheet with a rosette
export const CertificateIcon = (p: HomeIconProps): JSX.Element => (
  <Svg {...p}>
    <path d="M4 4.5A1.5 1.5 0 0 1 5.5 3h13A1.5 1.5 0 0 1 20 4.5v9a1.5 1.5 0 0 1-1.5 1.5H13" {...TINT} />
    <path d="M10 15H5.5A1.5 1.5 0 0 1 4 13.5v-9A1.5 1.5 0 0 1 5.5 3h13A1.5 1.5 0 0 1 20 4.5v9a1.5 1.5 0 0 1-1.5 1.5H15" />
    <path d="M7.5 7h9M7.5 10h4" />
    <circle cx="12.5" cy="15" r="2.5" />
    <path d="m11 17.2-.75 3.8 2.25-1.25 2.25 1.25-.75-3.8" />
  </Svg>
);

// Profiles: a stamp over its imprint
export const StampIcon = (p: HomeIconProps): JSX.Element => (
  <Svg {...p}>
    <path d="M5 15.5h14v2.5H5z" {...TINT} />
    <path d="M9.5 11.5V9.8a3 3 0 1 1 5 0v1.7" />
    <path d="M5 15.5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v2.5H5z" />
    <path d="M7 21h10" />
  </Svg>
);

// Signatures: a document with a handwritten stroke
export const SignatureIcon = (p: HomeIconProps): JSX.Element => (
  <Svg {...p}>
    <path d="M6 3h8l4 4v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" {...TINT} />
    <path d="M6 3h8l4 4v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" />
    <path d="M14 3v4h4M8 16.5c1.2-2.5 2.2-3.2 2.6-2.3.4 1-.6 2.8.4 2.6.9-.2 1.4-1.6 2.2-1.2.5.3.4 1 1.3 1h1" />
  </Svg>
);

// Checklist step done
export const StepDoneIcon = (p: HomeIconProps): JSX.Element => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" {...TINT} />
    <circle cx="12" cy="12" r="9" />
    <path d="m8.5 12.25 2.25 2.25 4.75-4.75" />
  </Svg>
);
