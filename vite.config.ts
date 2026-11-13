/// <reference types="vitest/config" />
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";
import pkg from "./package.json";

// @ts-expect-error process is a nodejs global
const host = process.env.TAURI_DEV_HOST;

// APP__* build variables the console may embed. Whitelisted on purpose: the API shares the APP__
// prefix, and anything defined here ends up in the public JavaScript.
const PUBLIC_ENV = ["APP__API__URL", "APP__ZITADEL__ISSUER", "APP__ZITADEL__CLIENT_ID", "APP__ZITADEL__PROJECT_ID"] as const;

// https://vite.dev/config/
export default defineConfig(async ({ mode }) => ({
  plugins: [react(), tailwindcss()],
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    ...publicEnv(mode),
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },

  // Vite options tailored for Tauri development and only applied in `tauri dev` or `tauri build`
  //
  // 1. prevent Vite from obscuring rust errors
  clearScreen: false,
  // 2. tauri expects a fixed port, fail if that port is not available
  server: {
    port: 1420,
    strictPort: true,
    host: host || false,
    hmr: host
      ? {
          protocol: "ws",
          host,
          port: 1421,
        }
      : undefined,
    watch: {
      // 3. tell Vite to ignore watching `src-tauri`
      ignored: ["**/src-tauri/**"],
    },
  },
}));

/** `import.meta.env.APP__*` defines from .env files + process environment, only the PUBLIC_ENV names. */
function publicEnv(mode: string): Record<string, string> {
  const all = loadEnv(mode, __dirname, "APP__");
  return Object.fromEntries(PUBLIC_ENV.map((k) => [`import.meta.env.${k}`, JSON.stringify(all[k] ?? "")]));
}
