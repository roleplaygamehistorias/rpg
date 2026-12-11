import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  reporter: [["list"], ["html", { open: "never" }]],
  outputDir: "test-results",
  use: {
    baseURL: "http://127.0.0.1:4173/rpg/",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
  webServer: {
    command:
      "rm -rf .playwright-site && mkdir -p .playwright-site/rpg && cp -R out/. .playwright-site/rpg/ && python3 -m http.server 4173 --directory .playwright-site",
    url: "http://127.0.0.1:4173/rpg/",
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
