import { defineConfig, devices } from "@playwright/test";

/**
 * Real-browser tests. They run against the Docker Compose stack:
 * when nothing answers on the web address, Playwright starts it with
 * `docker compose up --build` and stops it again at the end.
 * Set E2E_BASE_URL when the web port is not 3000 (for example http://localhost:3100).
 */
const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 30_000,
  reporter: [["list"]],
  use: {
    baseURL,
    // E2E_CHANNEL=chrome uses an installed Google Chrome instead of the downloaded Chromium.
    channel: process.env.E2E_CHANNEL || undefined,
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "docker compose up --build",
    cwd: "..",
    url: `${baseURL}/login`,
    reuseExistingServer: true,
    timeout: 360_000,
  },
});
