import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/e2e",
  workers: 1,
  webServer: process.env.APP_URL
    ? undefined
    : {
        command: "npm run start",
        url: "http://localhost:3000",
        reuseExistingServer: !process.env.CI,
      },
  use: {
    baseURL: process.env.APP_URL || "http://localhost:3000",
    viewport: { width: 1360, height: 960 },
    video: "on",
    launchOptions: { slowMo: 300 },
  },
});
