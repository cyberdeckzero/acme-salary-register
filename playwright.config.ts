import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/e2e",
  workers: 1,
  use: {
    baseURL: process.env.APP_URL || "http://localhost:3000",
    viewport: { width: 1360, height: 960 },
    video: "on",
    launchOptions: { slowMo: 300 },
  },
});
