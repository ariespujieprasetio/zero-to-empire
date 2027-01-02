import { test, expect } from "@playwright/test";
test("Q turns the movement reference without touchpad input", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Mulai perjalanan" }).click();
  await page.getByRole("button", { name: "Masuki Kampung" }).click();
  await expect(page.locator(".hud")).toBeVisible();
  await page.keyboard.down("q");
  await page.waitForTimeout(800);
  await page.keyboard.up("q");
  await page.keyboard.down("w");
  try {
    await expect.poll(() => page.locator(".minimap b").evaluate(el => (parseFloat((el as HTMLElement).style.left) - 50) / 2), { timeout: 10000 }).toBeLessThan(-1);
  } finally { await page.keyboard.up("w"); }
  await page.screenshot({ path: "docs/screenshots/keyboard-camera.png" });
});
test("keyboard exploration, manual camera turn, F interaction and saved follow preference", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.getByRole("button", { name: "Mulai perjalanan" }).click();
  await page.getByRole("button", { name: "Masuki Kampung" }).click();
  await expect(page.locator(".hud")).toBeVisible();
  const position = () =>
    page
      .locator(".minimap b")
      .evaluate((el) => ({
        x: (parseFloat((el as HTMLElement).style.left) - 50) / 2,
        z: (parseFloat((el as HTMLElement).style.bottom) - 50) / 1.3,
      }));
  await page.keyboard.down("w");
  await expect
    .poll(async () => (await position()).z, { timeout: 15000 })
    .toBeGreaterThan(-3.3);
  await page.keyboard.up("w");
  await page.waitForTimeout(400);
  const before = await position();
  await page.keyboard.down("a");
  await expect
    .poll(async () => (await position()).x, { timeout: 15000 })
    .toBeLessThan(-3.1);
  await page.keyboard.up("a");
  await page.waitForTimeout(400);
  expect(Math.abs((await position()).z - before.z)).toBeLessThan(0.2);
  await page.keyboard.down("e");
  await page.waitForTimeout(600);
  await page.keyboard.up("e");
  await expect(page.locator(".veil")).toHaveCount(0);
  await page.keyboard.press("f");
  await expect(
    page.getByRole("heading", { name: "Kedai Sela", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Tutup", exact: true }).click();
  await page.getByRole("button", { name: "Jeda", exact: true }).click();
  await page.getByRole("button", { name: "Pengaturan", exact: true }).click();
  await expect(page.getByLabel("Kamera mengikuti arah berjalan")).toBeChecked();
  await page.getByLabel("Kamera mengikuti arah berjalan").uncheck();
  await page.getByRole("button", { name: "Kembali", exact: true }).click();
  await page
    .getByRole("button", { name: "Simpan progres", exact: true })
    .click();
  await expect(page.locator(".toast")).toContainText("tersimpan");
  await page.reload();
  await page.getByRole("button", { name: "Lanjutkan", exact: true }).click();
  await expect(page.locator(".hud")).toBeVisible();
  await page.getByRole("button", { name: "Jeda", exact: true }).click();
  await page.getByRole("button", { name: "Pengaturan", exact: true }).click();
  await expect(
    page.getByLabel("Kamera mengikuti arah berjalan"),
  ).not.toBeChecked();
  expect(errors).toEqual([]);
});

test("W follows the camera after releasing a lateral turn", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Mulai perjalanan" }).click();
  await page.getByRole("button", { name: "Masuki Kampung" }).click();
  await expect(page.locator(".hud")).toBeVisible();
  const position = () => page.locator(".minimap b").evaluate(el => ({
    x: (parseFloat((el as HTMLElement).style.left) - 50) / 2,
    z: (parseFloat((el as HTMLElement).style.bottom) - 50) / 1.3,
  }));
  const start = await position();
  await page.keyboard.down("d");
  await page.waitForTimeout(1200);
  await page.keyboard.up("d");
  await page.waitForTimeout(200);
  const turned = await position();
  expect(turned.x - start.x).toBeGreaterThan(1);
  expect(Math.abs(turned.z - start.z)).toBeLessThan(0.2);
  await page.keyboard.down("w");
  await page.waitForTimeout(600);
  await page.keyboard.up("w");
  await page.waitForTimeout(200);
  const after = await position();
  expect(after.x - turned.x).toBeGreaterThan(0.5);
  expect(Math.abs(after.z - turned.z)).toBeLessThan(0.5);
});
