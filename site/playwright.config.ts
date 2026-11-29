// E2E against the production build served by `vite preview` (the router is mounted at /mcp by the Vite plugin).
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  globalSetup: "./e2e/global-setup.ts",
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: true,
  workers: 4,
  reporter: [["list"]],
  use: { baseURL: "http://localhost:4179", trace: "retain-on-failure", screenshot: "only-on-failure" },
  webServer: { command: "npx vite preview --port 4179 --strictPort --bypass-lock", url: "http://localhost:4179", reuseExistingServer: true, timeout: 60_000 },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
});
