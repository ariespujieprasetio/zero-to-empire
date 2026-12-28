import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  timeout: 90000,
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:5174",
    channel: "chrome",
    launchOptions: { args: ["--enable-webgl", "--ignore-gpu-blocklist"] },
    screenshot: "only-on-failure",
  },
  webServer: {
    command:
      "pnpm exec vite apps/frontend --host 127.0.0.1 --port 5174 --strictPort",
    env: { VITE_SUPABASE_URL: "", VITE_SUPABASE_PUBLISHABLE_KEY: "" },
    url: "http://127.0.0.1:5174",
    reuseExistingServer: false,
    timeout: 120000,
  },
  reporter: "list",
});
