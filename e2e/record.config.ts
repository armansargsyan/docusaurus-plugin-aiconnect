// Records the README's demo GIF (npm run record-demo): not part of the test run.
import { defineConfig } from '@playwright/test';
import base from './playwright.config.js';

export default defineConfig({
  ...base,
  testMatch: 'recordDemo.ts',
  outputDir: '../test-results/record',
  use: {
    ...base.use,
    viewport: { width: 1100, height: 660 },
    colorScheme: 'light',
  },
});
