import type { JSX } from 'react';

// Hero art: a document being sealed, with a signature, a verified seal and the certificate key; uses the theme tokens so it follows light/dark
export const HeroIllustration = (): JSX.Element => (
  <svg viewBox="0 0 320 240" fill="none" aria-hidden="true" className="h-auto w-full">
    <defs>
      <linearGradient id="hero-seal" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="var(--brand-vivid)" />
        <stop offset="1" stopColor="var(--brand)" />
      </linearGradient>
      <pattern id="hero-dots" width="14" height="14" patternUnits="userSpaceOnUse">
        <circle cx="1.5" cy="1.5" r="1.2" fill="var(--border)" />
      </pattern>
    </defs>

    <rect x="8" y="16" width="304" height="212" rx="24" fill="url(#hero-dots)" />

    {/* back sheet */}
    <g transform="rotate(-7 150 130)">
      <rect x="86" y="38" width="138" height="176" rx="12" fill="var(--secondary)" stroke="var(--border)" strokeWidth="2" />
    </g>

    {/* front document */}
    <rect x="98" y="30" width="138" height="180" rx="12" fill="var(--background)" stroke="var(--input)" strokeWidth="2" />
    <rect x="114" y="50" width="62" height="8" rx="4" fill="var(--foreground)" opacity="0.8" />
    {[72, 86, 100, 114].map((y, i) => (
      <rect key={y} x="114" y={y} width={i === 3 ? 64 : 106} height="5" rx="2.5" fill="var(--muted-foreground)" opacity="0.28" />
    ))}

    {/* signature box */}
    <rect x="114" y="138" width="106" height="52" rx="8" fill="var(--brand-soft)" stroke="var(--brand)" strokeWidth="1.5" strokeDasharray="4 4" />
    <path d="M124 174c6-14 12-20 15-14s-4 15 3 13 8-13 14-10 1 10 7 10 6-6 11-6 6 3 12 2" stroke="var(--brand)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />

    {/* verified seal */}
    <g transform="translate(232 150)">
      <circle r="34" fill="url(#hero-seal)" />
      <circle r="27" fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="2 3" />
      <path d="m-11 1 7 7 15-15" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </g>

    {/* certificate key */}
    <g transform="translate(58 62)">
      <rect x="-26" y="-22" width="52" height="44" rx="12" fill="var(--background)" stroke="var(--border)" strokeWidth="2" />
      <circle cx="-7" cy="0" r="7" stroke="var(--success)" strokeWidth="2.5" />
      <path d="M0 0h14m-5 0v6m5-6v4" stroke="var(--success)" strokeWidth="2.5" strokeLinecap="round" />
    </g>

    {/* MFA badge */}
    <g transform="translate(62 176)">
      <rect x="-30" y="-15" width="60" height="30" rx="15" fill="var(--background)" stroke="var(--border)" strokeWidth="2" />
      <circle cx="-14" cy="0" r="5" fill="var(--success)" />
      <rect x="-4" y="-3.5" width="24" height="7" rx="3.5" fill="var(--muted-foreground)" opacity="0.35" />
    </g>

    {/* connectors */}
    <path d="M84 62h14M92 176h6" stroke="var(--input)" strokeWidth="2" strokeDasharray="3 4" strokeLinecap="round" />
    <circle cx="268" cy="54" r="5" fill="var(--brand-vivid)" opacity="0.35" />
    <circle cx="286" cy="78" r="3" fill="var(--brand-vivid)" opacity="0.25" />
  </svg>
);
