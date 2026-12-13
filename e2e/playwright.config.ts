// The end-to-end test: the example site, built and served, in a real browser with a scripted wallet.
import { defineConfig, devices } from '@playwright/test';

const PORT = 4620;

export default defineConfig({
  testDir: '.',
  outputDir: '../test-results',
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never', outputFolder: '../playwright-report' }]] : 'list',
  use: {
    baseURL: `http://localhost:${String(PORT)}`,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      // Locally PW_CHANNEL=chrome runs the installed Chrome instead of a downloaded browser.
      use: { ...devices['Desktop Chrome'], ...(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {}) },
    },
  ],
  webServer: {
    // The site must be built first (npm run example:build): the index only exists in a build.
    command: `npm run serve -w example -- --port ${String(PORT)} --no-open`,
    url: `http://localhost:${String(PORT)}`,
    reuseExistingServer: !process.env.CI,
  },
});
