import { defineConfig } from '@playwright/test'

const browserName = process.env.TEST_BROWSER === 'firefox' ? 'firefox'
  : process.env.TEST_BROWSER === 'webkit' ? 'webkit' : 'chromium'

const port = process.env.TEST_PORT ?? '4173'
const baseURL = `http://localhost:${port}`

export default defineConfig({
  testDir: './tests',
  use: {
    browserName,
    baseURL,
    launchOptions: { executablePath: browserName === 'chromium' ? process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE : undefined },
  },
  webServer: {
    command: `npm run dev -- --host localhost --port ${port} --strictPort`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
})
