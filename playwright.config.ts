import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.PORT || 3100);
export const BASE_URL = process.env.BASE_URL || `http://127.0.0.1:${PORT}`;
const CI = !!process.env.CI;
// Locally you can use an installed Chrome (PW_CHANNEL=chrome); CI uses Playwright's bundled Chromium.
const channel = process.env.PW_CHANNEL || undefined;
const rootArgs = process.getuid?.() === 0 ? ['--no-sandbox'] : [];

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,               // the demo app keeps state in memory; one worker keeps runs deterministic
  workers: 1,
  forbidOnly: CI,
  retries: CI ? 2 : 0,
  timeout: 30_000,
  expect: { timeout: 5_000 },
  reporter: CI
    ? [['list'], ['blob'], ['junit', { outputFile: 'test-results/junit.xml' }], ['github']]   // blob: shards are merged into one HTML report
    : [['list'], ['html', { open: 'never' }], ['junit', { outputFile: 'test-results/junit.xml' }]],
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: process.env.PW_VIDEO === 'off' ? 'off' : 'retain-on-failure',   // PW_VIDEO=off where ffmpeg isn't installed
    testIdAttribute: 'data-testid',
    launchOptions: { args: rootArgs },
  },
  projects: [
    { name: 'api', testDir: './tests/api' },
    { name: 'desktop-chrome', testMatch: /(ui|e2e)\/.*\.spec\.ts/, use: { ...devices['Desktop Chrome'], channel } },
    { name: 'mobile-chrome', testMatch: /(ui|e2e)\/.*\.spec\.ts/, grep: /@smoke/, use: { ...devices['Pixel 7'], channel } },
  ],
  webServer: {
    command: 'node app/server.js',
    url: `${BASE_URL}/health`,
    env: { PORT: String(PORT), TEST_MODE: '1' },
    reuseExistingServer: !CI,
  },
});
