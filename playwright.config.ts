import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  workers: 2,
  timeout: 45000,
  use: {
    baseURL: process.env.BASE_URL || "http://127.0.0.1:4175/",
    channel: process.env.CI ? "chromium" : "chrome",
    viewport: { width: 1440, height: 960 },
    screenshot: "only-on-failure",
  },
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: "npm run preview -- --host 127.0.0.1 --port 4175 --strictPort",
        url: "http://127.0.0.1:4175/",
        reuseExistingServer: true,
      },
});
