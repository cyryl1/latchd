import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',
      // Only the CLI: the networking files are still TODO stubs.
      include: ['src/cli.ts', 'src/cli/**'],
      reporter: ['text'],
      thresholds: { lines: 95, branches: 95, perFile: true },
    },
  },
});
