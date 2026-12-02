import { existsSync } from 'node:fs'
import { defineConfig } from 'vitest/config'

// Outside Docker, TEST_DATABASE_URL comes from the git-ignored root .env (variables already set,
// for example by docker-compose, win).
const envFile = new URL('../../.env', import.meta.url)
if (existsSync(envFile)) process.loadEnvFile(envFile)

export default defineConfig({
  test: {
    globalSetup: ['./test/global-setup.js'],
    setupFiles: ['./test/setup-env.js'],
    fileParallelism: false, // one shared test database
    testTimeout: 20000,
    hookTimeout: 30000
  }
})
