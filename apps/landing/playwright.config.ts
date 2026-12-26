import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

export default defineConfig({
  testDir: "./e2e",
  // The home runs scroll-through plus an accessibility audit over a long page with moving backgrounds: it needs more than the 30s default under load
  timeout: 120_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL: `http://localhost:${PORT}`, trace: "retain-on-failure", locale: "it-IT" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    // The production build with production URLs: what visitors and search engines get.
    command: "npm run build && npm run start",
    url: `http://localhost:${PORT}`,
    // Never adopt a development server: its URLs are the localhost defaults, not the ones under test.
    reuseExistingServer: false,
    timeout: 240_000,
    env: {
      NEXT_PUBLIC_SITE_URL: "https://suiteasd.example",
      NEXT_PUBLIC_APP_URL: "https://app.suiteasd.example",
    },
  },
});
