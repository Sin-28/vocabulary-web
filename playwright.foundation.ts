import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:5176";
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.browser.ts",
  use: { baseURL, viewport: { width: 320, height: 720 } },
  webServer: { command: "npm run dev:firebase", url: baseURL },
});
