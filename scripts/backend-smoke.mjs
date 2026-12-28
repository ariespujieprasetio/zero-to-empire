import { spawn } from "node:child_process";
import assert from "node:assert/strict";
const child = spawn(process.execPath, ["apps/backend/dist/main.js"], {
  windowsHide: true,
  env: {
    ...process.env,
    HOST: "127.0.0.1",
    PORT: "3101",
    SUPABASE_URL: "",
    SUPABASE_PUBLISHABLE_KEY: "",
  },
  stdio: "pipe",
});
let logs = "";
child.stdout.on("data", (data) => {
  logs += data;
});
child.stderr.on("data", (data) => {
  logs += data;
});
try {
  let ready = false;
  for (let i = 0; i < 80; i++) {
    try {
      const r = await fetch("http://127.0.0.1:3101/health");
      if (r.ok) {
        const body = await r.json();
        assert.equal(body.cloudConfigured, false);
        ready = true;
        break;
      }
    } catch {
      /* startup */
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  assert.ok(ready, "Backend did not start: " + logs);
  assert.equal((await fetch("http://127.0.0.1:3101/account")).status, 401);
  assert.equal(
    (
      await fetch("http://127.0.0.1:3101/account", {
        headers: { authorization: "Bearer synthetic-test" },
      })
    ).status,
    503,
  );
  assert.equal((await fetch("http://127.0.0.1:3101/payments")).status, 404);
  console.log(
    "PASS: compiled Nest health, unauthenticated 401, unconfigured auth 503, absent payments 404",
  );
} finally {
  child.kill();
}
