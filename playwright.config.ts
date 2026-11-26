import { defineConfig, devices } from '@playwright/test';

try{process.loadEnvFile();}catch{}
if (!process.env.BASE_URL){
  throw new Error("BASE_URL is not set. Add it to .env");
}

/**
 * Parallel settings
 * - Workers  = parallel tests on ONE machine (threads). Set with WORKERS=4 or --workers=4.
 * - Shards   = split the suite across MACHINES. Run with --shard=1/4 ... --shard=4/4.
 *   In CI each shard writes a "blob" report; merge them with `npm run merge-reports`.
 */
const isCI = !!process.env.CI;
const isShard = process.argv.some((arg) => arg.startsWith('--shard'));

export default defineConfig({
  testDir: './tests',
  fullyParallel: true, // every test (not only every file) can run in parallel
  workers: process.env.WORKERS ? Number(process.env.WORKERS) : 3,
  retries: isCI ? 1 : 0,
  forbidOnly: isCI,
  timeout: 30_000,
  expect: { timeout: 10_000 },

  reporter: isShard
    ? [['blob'], ['list']] // shards: blob report, merged later into one HTML report
    : [['html', { open: 'never' }], ['junit', { outputFile: 'test-results/junit.xml' }], ['list']],

  use: {
    baseURL: process.env.BASE_URL,
    headless: process.env.HEADED !== 'true',
    // Optional: point to a Chrome/Chromium you already have instead of the Playwright download
    launchOptions: process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
    viewport: { width: 1366, height: 768 },
    screenshot: 'only-on-failure',
    video: 'retain-on-failure', // recording of failed tests, shown in the HTML report
    trace: 'retain-on-failure', // step-by-step replay: npx playwright show-trace <file>
  },

  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    // Uncomment to run the same tests on more browsers:
    // { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    // { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
