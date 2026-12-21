import { defineConfig, devices } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';

const BACKEND_PORT = 8180;
const FRONTEND_PORT = 5273;

// E2E_BASE_URL pointe vers une application déjà démarrée (fraîchement : une seule session par jour).
// Sans cette variable, Playwright démarre son propre backend et son propre frontend.
const externalBaseUrl = process.env.E2E_BASE_URL;

const testDir = defineBddConfig({
  features: 'features/*.feature',
  steps: 'steps/*.ts',
});

export default defineConfig({
  testDir,
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: externalBaseUrl ?? `http://localhost:${FRONTEND_PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: externalBaseUrl
    ? undefined
    : [
        {
          name: 'backend',
          cwd: '../backend',
          command: 'npx tsx src/infrastructure/http/server.ts',
          env: { PORT: String(BACKEND_PORT) },
          url: `http://localhost:${BACKEND_PORT}/metrics`,
          reuseExistingServer: false,
          timeout: 60_000,
        },
        {
          name: 'frontend',
          cwd: '../frontend',
          command: `npx vite --port ${FRONTEND_PORT} --strictPort`,
          env: { VITE_API_URL: `http://localhost:${BACKEND_PORT}` },
          url: `http://localhost:${FRONTEND_PORT}`,
          reuseExistingServer: false,
          timeout: 60_000,
        },
      ],
});
