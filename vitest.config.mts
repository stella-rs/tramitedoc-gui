import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Pure-logic tests next to their modules (*.test.ts); no DOM, no Next runtime
export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./', import.meta.url)) } },
  test: {
    environment: 'node',
    include: ['**/*.test.ts'],
    exclude: ['node_modules/**', 'legacy/**', 'src-tauri/**', 'out/**', '.next/**'],
  },
});
