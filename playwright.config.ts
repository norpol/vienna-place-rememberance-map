import { defineConfig } from "@playwright/test";
import { existsSync } from "node:fs";
export default defineConfig({
  testDir: "tests",
  workers: 1,
  timeout: 90000,
  expect: { timeout: 12000 },
  webServer: process.env.ATLAS_URL
    ? undefined
    : {
        command: "npm run preview -- --port 4173 --strictPort --bypass-lock",
        url: "http://localhost:4173",
        reuseExistingServer: true,
      },
  use: {
    baseURL: process.env.ATLAS_URL || "http://localhost:4173/",
    launchOptions: process.env.CHROMIUM_PATH
      ? { executablePath: process.env.CHROMIUM_PATH }
      : existsSync("/usr/bin/chromium")
        ? { executablePath: "/usr/bin/chromium" }
        : {},
    viewport: { width: 1366, height: 825 },
    reducedMotion: "reduce",
  },
});
