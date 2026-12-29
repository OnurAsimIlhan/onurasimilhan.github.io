import { defineConfig } from '@playwright/test';

/** Checks the finished site in out/, so run `npm run build` first. Uses the Chrome that is installed on this computer. */
export default defineConfig({
  testDir: 'tests/browser',
  fullyParallel: true,
  workers: 4,
  timeout: 45_000,
  reporter: 'list',
  use: { baseURL: 'http://localhost:4173', channel: 'chrome' },
  webServer: {
    command: 'node scripts/preview.mjs 4173',
    url: 'http://localhost:4173',
    reuseExistingServer: true,
  },
});
