import { defineConfig, devices } from "@playwright/test";

/** The store under test; it must run already and accept the "system" test payment. */
const baseURL = process.env.STORE_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "tests",
  outputDir: "test-results",
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: 4,
  timeout: 45_000,
  reporter: "list",
  use: { baseURL, locale: "en-GB", trace: "retain-on-failure", actionTimeout: 10_000 },
  projects: [
    { name: "desktop", use: devices["Desktop Chrome"], testIgnore: /performance/ },
    { name: "mobile", use: devices["Pixel 7"], testIgnore: /performance/ },
    // Measured alone, once the others are done, so that they do not slow the pages down.
    { name: "performance", testMatch: /performance/, dependencies: ["desktop", "mobile"] },
  ],
});
