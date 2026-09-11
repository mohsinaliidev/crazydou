import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  // Kept low: 4 concurrent Chromium instances starting at once in this
  // sandboxed environment caused CPU contention that stalled the first
  // batch of page loads past the test timeout — not an app issue (the
  // same routes load in 2-6s once contention eases). Real CI with more
  // headroom can raise this.
  workers: 2,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: "http://localhost:3002",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    // Chromium-based mobile emulation (not iPhone/WebKit) — only chromium is
    // installed in this environment.
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    // Tests run against a production build (`pnpm build && PORT=3002 pnpm start`)
    // rather than `pnpm dev` — Turbopack's on-demand dev compilation under
    // concurrent Playwright workers caused every route's first hit to stall
    // past the test timeout. Production serves pre-compiled output, so this
    // avoids that entirely and better reflects real behavior anyway.
    command: "pnpm start",
    url: "http://localhost:3002",
    reuseExistingServer: true,
    timeout: 60_000,
    env: { PORT: "3002" },
  },
});
