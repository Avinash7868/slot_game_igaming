import { existsSync } from 'node:fs'
import { defineConfig } from '@playwright/test'

/**
 * Full stack in headless Chromium, on its own ports (API 4290, web 5290) so a running dev stack is
 * never disturbed. It uses the TEST database (migrated and seeded on start); every test registers
 * a fresh player, so runs never depend on each other's balances.
 */
const envFile = new URL('../.env', import.meta.url)
if (existsSync(envFile)) process.loadEnvFile(envFile)
const testDb = process.env.TEST_DATABASE_URL ?? 'postgres://orbitrun:orbitrun@localhost:5432/orbitrun_test'

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  use: { baseURL: 'http://localhost:5290', headless: true, screenshot: 'only-on-failure' },
  webServer: [
    {
      command: 'npm run db:setup && npm run start',
      cwd: '../apps/api',
      url: 'http://localhost:4290/health',
      env: { ...process.env, DATABASE_URL: testDb, PORT: '4290', CORS_ORIGIN: 'http://localhost:5290', LOG_LEVEL: 'warn' },
      reuseExistingServer: false,
      timeout: 90_000
    },
    {
      command: 'npx vite --port 5290',
      cwd: '../apps/web',
      url: 'http://localhost:5290',
      env: { ...process.env, VITE_PROXY_TARGET: 'http://localhost:4290' },
      reuseExistingServer: false,
      timeout: 90_000
    }
  ]
})
