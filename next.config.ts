import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';

// APP__* build variables the console may embed. Whitelisted on purpose: the API shares the APP__ prefix,
// and anything listed here ends up in the public JavaScript
const PUBLIC_ENV = ['APP__API__URL', 'APP__ZITADEL__ISSUER', 'APP__ZITADEL__CLIENT_ID', 'APP__ZITADEL__PROJECT_ID'] as const;

// Tauri's CLI sets TAURI_ENV_PLATFORM for beforeDevCommand/beforeBuildCommand: desktop vs web is fixed at build time
const target = process.env.TAURI_ENV_PLATFORM ? 'desktop' : 'web';

const nextConfig = (phase: string): NextConfig => ({
  // One static export (out/) served by nginx and bundled by Tauri: no server, no server actions.
  // Build only: in `next dev` the export mode rejects any /system/<slug> not listed in generateStaticParams
  output: phase === PHASE_DEVELOPMENT_SERVER ? undefined : 'export',
  // /system/ -> system/index.html: the layout nginx and Tauri's asset resolver both understand
  trailingSlash: true,
  images: { unoptimized: true },
  env: { ...Object.fromEntries(PUBLIC_ENV.map((key) => [key, process.env[key] ?? ''])), APP__TARGET: target },
  // Tauri's dev server must not be proxied through another host name
  allowedDevOrigins: ['localhost', '127.0.0.1', 'tauri.localhost'],
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
});

export default nextConfig;
