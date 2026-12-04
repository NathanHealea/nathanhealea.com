import { defineConfig, devices } from '@playwright/test';
import { CONTENT_DIR } from './tests/e2e/content-root';

// Not 4321, so e2e runs do not collide with a running `astro dev`.
const port = 4322;

// Builds the fixture content into its own output folder, so the real dist/ is never overwritten.
const e2eEnv = { CONTENT_ROOT: CONTENT_DIR, ASTRO_OUT_DIR: './dist-e2e' };

export default defineConfig({
  testDir: 'tests/e2e',
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${port}`,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    // --ignore-lock keeps astro preview in the foreground; Astro 7 otherwise
    // detaches when it detects an agent shell, and Playwright reads that as a crash.
    command: `npm run build -- --force && npm run preview -- --port ${port} --ignore-lock`,
    env: e2eEnv,
    url: `http://localhost:${port}`,
    timeout: 180_000,
  },
});
