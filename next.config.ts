import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';

// Whitelist of APP__* vars to embed: the API shares the prefix and these end up in public JavaScript
const PUBLIC_ENV = ['APP__API__URL', 'APP__ZITADEL__ISSUER', 'APP__ZITADEL__CLIENT_ID', 'APP__ZITADEL__PROJECT_ID'] as const;

// Tauri's CLI sets TAURI_ENV_PLATFORM for beforeDevCommand/beforeBuildCommand: desktop vs web is fixed at build time
const target = process.env.TAURI_ENV_PLATFORM ? 'desktop' : 'web';

const nextConfig = (phase: string): NextConfig => ({
  // Static export for nginx and Tauri; build only, as `next dev` export mode rejects unlisted /system/<slug>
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
