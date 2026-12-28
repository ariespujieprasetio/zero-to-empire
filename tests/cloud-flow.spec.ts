import { test, expect } from "@playwright/test";
import { fresh } from "../packages/game-core/src/index.js";
test("configured account loads cloud directly, retries failure and preserves local backup without uploads", async ({
  page,
}) => {
  const user = {
    id: "00000000-0000-4000-8000-000000000001",
    aud: "authenticated",
    role: "authenticated",
    email: "player@example.test",
    app_metadata: { provider: "email" },
    user_metadata: {},
    created_at: "2026-01-01T00:00:00Z",
  };
  // SDK transport fixture only. No real provider receives these requests or credentials.
  const encode = (x: unknown) =>
    Buffer.from(JSON.stringify(x)).toString("base64url");
  const token = [
    encode({ alg: "HS256", typ: "JWT" }),
    encode({ sub: user.id, exp: Math.floor(Date.now() / 1000) + 3600 }),
    "fixture",
  ].join(".");
  const remote = fresh("Cloud Player");
  remote.food = 7;
  const unexpected: string[] = [];
  let reads = 0;
  let uploads = 0;
  await page.route("https://zte-fixture.supabase.co/**", async (route) => {
    const req = route.request(),
      url = new URL(req.url());
    const fulfill = (body: unknown, status = 200) =>
      route.fulfill({
        status,
        contentType: "application/json",
        body: JSON.stringify(body),
      });
    if (url.pathname === "/auth/v1/token")
      return fulfill({
        access_token: token,
        refresh_token: "fixture-refresh",
        expires_in: 3600,
        token_type: "bearer",
        user,
      });
    if (url.pathname === "/auth/v1/user") return fulfill(user);
    if (url.pathname === "/rest/v1/game_saves" && req.method() === "GET") {
      reads++;
      if (reads === 1)
        return fulfill({ message: "Fixture request rejected" }, 400);
      if (reads === 2) return fulfill([]);
      await new Promise((resolve) => setTimeout(resolve, 500));
      return fulfill([
        {
          user_id: user.id,
          slot: "main",
          revision: 4,
          schema_version: 1,
          state: remote,
          updated_at: "2026-01-01T00:00:00Z",
        },
      ]);
    }
    if (url.pathname.includes("/rpc/") || url.pathname.startsWith("/storage/"))
      uploads++;
    unexpected.push(req.method() + " " + url.pathname);
    return route.abort();
  });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.evaluate(
    (local) =>
      new Promise<void>((resolve, reject) => {
        const r = indexedDB.open("zero-to-empire", 1);
        r.onupgradeneeded = () => r.result.createObjectStore("slots");
        r.onerror = () => reject(r.error);
        r.onsuccess = () => {
          const tx = r.result.transaction("slots", "readwrite");
          tx.objectStore("slots").put(local, "current");
          tx.oncomplete = () => {
            r.result.close();
            resolve();
          };
        };
      }),
    fresh("Local Player"),
  );
  await page.getByRole("button", { name: "Masuk / Daftar" }).click();
  await page.getByLabel("Email", { exact: true }).fill(user.email);
  await page.getByLabel("Kata sandi", { exact: true }).fill("fixture-password");
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await expect(page.getByText("Akun terhubung", { exact: true })).toBeVisible();
  const load = page.getByRole("button", { name: "Muat progres cloud" });
  await load.click();
  await expect(
    page.getByText("Operasi cloud gagal.", { exact: false }),
  ).toBeVisible();
  await load.click();
  await expect(
    page.getByText("Akun ini belum memiliki save cloud.", { exact: false }),
  ).toBeVisible();
  await load.click();
  await page.keyboard.press("Escape");
  await expect(page.locator(".hud")).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("heading", { name: "Cloud Player" }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "Bekal: 7" })).toBeVisible();
  await page.screenshot({ path: "docs/screenshots/cloud-load.png", animations: "disabled" });
  const backup = await page.evaluate(
    () =>
      new Promise<string>((resolve) => {
        const r = indexedDB.open("zero-to-empire");
        r.onsuccess = () => {
          const q = r.result
            .transaction("slots")
            .objectStore("slots")
            .get("backup");
          q.onsuccess = () => {
            resolve(q.result.name);
            r.result.close();
          };
        };
      }),
  );
  expect(backup).toBe("Local Player");
  expect(uploads).toBe(0);
  expect(unexpected).toEqual([]);
  expect(errors).toEqual([]);
  await page.reload();
  await page.getByRole("button", { name: "Lanjutkan", exact: true }).click();
  await expect(page.locator('.hud')).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("heading", { name: "Cloud Player" }),
  ).toBeVisible();
});
