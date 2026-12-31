import { defineConfig, loadEnv } from "vite";
import { publicConfig } from "@zte/database";
import { fileURLToPath } from "node:url";
const frontendDirectory = fileURLToPath(new URL(".", import.meta.url));
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, frontendDirectory, "VITE_");
  for (const key of Object.keys(env))
    if (!["VITE_SUPABASE_URL", "VITE_SUPABASE_PUBLISHABLE_KEY"].includes(key))
      throw new Error("Unexpected browser environment variable: " + key);
  // Reject server-only keys BEFORE Vite can inline environment values into a public bundle.
  publicConfig(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_PUBLISHABLE_KEY);
  return {
    // Concurrent local/cloud-fixture servers must not rename the same optimizer cache.
    cacheDir: fileURLToPath(
      new URL(
        process.env.ZTE_TEST_CACHE_SCOPE === "local"
          ? "node_modules/.vite/e2e-local"
          : process.env.ZTE_TEST_CACHE_SCOPE === "cloud-fixture"
            ? "node_modules/.vite/e2e-cloud-fixture"
            : "node_modules/.vite/app",
        import.meta.url,
      ),
    ),
    envDir: frontendDirectory,
    server: { host: "127.0.0.1", port: 5173, strictPort: true },
    build: { outDir: "dist" },
  };
});
