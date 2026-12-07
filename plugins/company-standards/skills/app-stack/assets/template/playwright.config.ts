import { defineConfig } from "@playwright/test";

// Browser smoke tests. Run with `npx playwright install chromium && npm run test:e2e`.
export default defineConfig({
  testDir: "tests/e2e",
  use: { baseURL: "http://localhost:3000" },
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000/api/health",
    reuseExistingServer: true,
    env: { AUTH_DEV_LOGIN: "true", BETTER_AUTH_URL: "http://localhost:3000" },
  },
});
