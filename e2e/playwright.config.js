import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
    channel: 'chrome',
  },
  webServer: [
    {
      command: 'cd .. && npm run dev:backend',
      port: 8000,
      reuseExistingServer: false,
      env: {
        DATABASE_URL: 'sqlite:///./test.db',
        TAKE_OWNERSHIP_TEST: '1'
      }
    },
    {
      command: 'cd ../frontend && npm run dev',
      port: 5173,
      reuseExistingServer: false,
    }
  ],
});
