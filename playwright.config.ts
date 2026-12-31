import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  timeout: 90000,
  workers: 1,
  projects: [
    { name: "local", testIgnore: "**/cloud-flow.spec.ts" },
    {
      name: "cloud-fixture",
      testMatch: "**/cloud-flow.spec.ts",
      use: { baseURL: "http://127.0.0.1:5175" },
    },
  ],
  use: {
    baseURL: "http://127.0.0.1:5174",
    channel: "chrome",
    launchOptions: { args: ["--enable-webgl", "--ignore-gpu-blocklist"] },
    screenshot: "only-on-failure",
  },
  webServer: [
    {
      command:
        "pnpm exec vite apps/frontend --host 127.0.0.1 --port 5174 --strictPort",
      env: {
        VITE_SUPABASE_URL: "",
        VITE_SUPABASE_PUBLISHABLE_KEY: "",
        ZTE_TEST_CACHE_SCOPE: "local",
      },
      url: "http://127.0.0.1:5174",
      reuseExistingServer: false,
      timeout: 120000,
    },
    {
      command:
        "pnpm exec vite apps/frontend --host 127.0.0.1 --port 5175 --strictPort",
      env: {
        ZTE_TEST_CACHE_SCOPE: "cloud-fixture",
        VITE_SUPABASE_URL: "https://zte-fixture.supabase.co",
        VITE_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_fixture",
      },
      url: "http://127.0.0.1:5175",
      reuseExistingServer: false,
      timeout: 120000,
    },
  ],
  reporter: "list",
});
