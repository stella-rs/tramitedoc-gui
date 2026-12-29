// First: globals.css declares the cascade-layer order the Astryx CSS relies on
import './globals.css';
import '@fontsource-variable/inter';
import '@fontsource-variable/geist-mono';
import type { Metadata, Viewport } from 'next';
import type { JSX, ReactNode } from 'react';
import { AppProviders } from '@/components/providers/providers';
import { ThemeScript } from '@/components/providers/theme-script';

export const metadata: Metadata = {
  title: { default: 'Tramitedoc · Consola', template: '%s · Tramitedoc' },
  description: 'Consola de administración de Tramitedoc y firma con el agente local.',
  applicationName: 'Tramitedoc',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '32x32' },
      { url: '/logo.png', type: 'image/png' },
    ],
    apple: '/apple-touch-icon.png',
  },
  robots: { index: false, follow: false },
};

// Browser chrome matches the header (--primary), as in sgd-app
export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#c96442' },
    { media: '(prefers-color-scheme: dark)', color: '#c96442' },
  ],
  colorScheme: 'light dark',
};

interface RootLayoutProps {
  children: ReactNode;
}

// Root shell: fonts, pre-hydration theme script and client providers
const RootLayout = ({ children }: RootLayoutProps): JSX.Element => (
  <html lang="es" className="h-full" suppressHydrationWarning>
    <head>
      <ThemeScript />
    </head>
    <body className="h-full">
      <AppProviders>{children}</AppProviders>
    </body>
  </html>
);

export default RootLayout;
