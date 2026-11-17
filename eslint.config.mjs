import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override eslint-config-next's default ignores; legacy/ is pre-Next (Vite) code kept during the migration
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    'legacy/**',
    'src-tauri/**',
  ]),
]);

export default eslintConfig;
