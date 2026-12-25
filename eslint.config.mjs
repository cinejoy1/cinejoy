import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { FlatCompat } from '@eslint/eslintrc';

const require = createRequire(import.meta.url);

const compat = new FlatCompat({
  baseDirectory: path.dirname(fileURLToPath(import.meta.url)),
  // pnpm keeps the plugins next to eslint-config-next, not in the project root.
  resolvePluginsRelativeTo: path.dirname(require.resolve('eslint-config-next')),
});

const config = [
  { ignores: ['.next/**', 'node_modules/**', 'next-env.d.ts'] },
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  {
    rules: {
      // Existing code uses `any` widely. Reported, but not a build blocker.
      '@typescript-eslint/no-explicit-any': 'warn',
    },
  },
];

export default config;
