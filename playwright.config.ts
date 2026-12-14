import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:4173";
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  use: { baseURL },
  webServer: [
    { command: "npm run preview -- --strictPort", url: baseURL },
    {
      command: "npm run dev -- --port 5175 --strictPort --bypass-lock",
      url: "http://127.0.0.1:5175",
    },
  ],
});
