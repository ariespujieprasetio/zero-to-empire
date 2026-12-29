import fs from "node:fs";
import { parseEnv } from "node:util";
import { publicConfig } from "../packages/database/dist/index.js";

// Only public configuration is consumed. No login, RPC, uploads or mutations.
const file = "apps/frontend/.env";
const env = {
  ...(fs.existsSync(file) ? parseEnv(fs.readFileSync(file, "utf8")) : {}),
  ...process.env,
};
const checks = [];
try {
  const config = publicConfig(
    env.VITE_SUPABASE_URL,
    env.VITE_SUPABASE_PUBLISHABLE_KEY,
  );
  if (!config) throw new Error("missing-config");
  const request = (path) =>
    fetch(`${config.url}${path}`, {
      method: "GET",
      headers: { apikey: config.key },
      redirect: "error",
      signal: AbortSignal.timeout(15000),
    });
  const auth = await request("/auth/v1/settings");
  checks.push({
    check: "public-auth-connectivity",
    passed: auth.status === 200,
    httpStatus: auth.status,
  });
  await auth.body?.cancel();
  for (const table of ["game_saves", "save_versions", "save_operations"]) {
    // limit=0 never downloads save rows, even if the grant is accidentally open.
    const response = await request(`/rest/v1/${table}?select=user_id&limit=0`);
    const body = await response.json().catch(() => null);
    checks.push({
      check: `anonymous-read-denied:${table}`,
      passed: [401, 403].includes(response.status) && body?.code === "42501",
      httpStatus: response.status,
    });
  }
} catch {
  // Never print fetch errors or environment values: they may include URLs/headers.
  checks.push({ check: "configuration-or-network", passed: false });
}
const report = {
  date: new Date().toISOString(),
  mode: "read-only-public",
  checks,
  limitations:
    "No authenticated ownership, bank migration, Storage, session expiry or cross-device behavior verified. Run supabase/checks/phase1_readiness.sql separately and complete the manual account matrix.",
};
fs.writeFileSync(
  "docs/supabase-public-checks.json",
  JSON.stringify(report, null, 2) + "\n",
);
console.log(JSON.stringify(report, null, 2));
if (checks.some((check) => !check.passed)) process.exitCode = 1;
