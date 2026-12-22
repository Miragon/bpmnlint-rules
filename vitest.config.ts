import { configDefaults, defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    include: ['test/**/*.spec.ts'],
    exclude: [...configDefaults.exclude, 'test/fixtures/guardrails/**'],
  },
});
