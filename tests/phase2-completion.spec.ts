import { test, expect, type Page } from "@playwright/test";
import { fresh, type GameState } from "../packages/game-core/dist/index.js";
async function load(page: Page, fixture: GameState) {
  await page.goto("/");
  await page.getByRole("button", { name: "Mulai perjalanan" }).click();
  await page.getByRole("button", { name: "Masuki Kampung" }).click();
  await expect(page.locator(".hud")).toBeVisible();
  await page.getByRole("button", { name: "Jeda", exact: true }).click();
  await page
    .locator("input[type=file]")
    .setInputFiles({
      name: "phase2-fixture.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(fixture)),
    });
  await expect(page.locator(".hud")).toBeVisible();
}
async function reload(page: Page) {
  await page.getByRole("button", { name: "Tutup", exact: true }).click();
  await page.getByRole("button", { name: "Jeda", exact: true }).click();
  await page.getByRole("button", { name: "Simpan progres" }).click();
  await expect(page.locator(".toast")).toContainText("tersimpan");
  await page.reload();
  await page.getByRole("button", { name: "Lanjutkan", exact: true }).click();
  await expect(page.locator(".hud")).toBeVisible();
}
test("friendship unlocks contextual advice, persists and denies a second reward", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const s = fresh();
  s.seconds = 2700;
  s.position = { x: -19.5, z: 0 };
  s.district = {
    training: { finance: 0, technical: 0 },
    visits: {},
    bonds: { "resident-0": 10 },
  };
  await load(page, s);
  await page.locator(".interact").click();
  await expect(
    page.getByRole("button", { name: /Minta saran kerja.*Bima/ }),
  ).toBeDisabled();
  await page.getByRole("button", { name: /Minta saran kerja.*Aruna/ }).click();
  await expect(page.locator(".district-notice")).toContainText(
    "kurir tanpa biaya masuk",
  );
  await expect(page.locator(".district-panel")).toContainText(
    "Aruna · Kedekatan: 12/100",
  );
  await page.locator(".district-notice").scrollIntoViewIfNeeded();
  await page.screenshot({ path: "docs/screenshots/phase2-dialogue.png" });
  await reload(page);
  await page.locator(".interact").click();
  await expect(page.locator(".district-panel")).toContainText(
    "Aruna · Kedekatan: 12/100",
  );
  await page.getByRole("button", { name: /Minta saran kerja.*Aruna/ }).click();
  await expect(page.locator(".district-notice")).toContainText(
    "Belum tersedia",
  );
  expect(errors).toEqual([]);
});
test("trained courier finishes an accepted contract once and survives reload", async ({
  page,
}) => {
  const s = fresh();
  s.position = { x: -3.4, z: -3 };
  s.deliveries = 6;
  s.xp = 100;
  s.job = "accepted";
  await load(page, s);
  await page.locator(".interact").click();
  await page.getByRole("button", { name: /Rute kurir terlatih/ }).click();
  await expect(page.getByTestId("balance")).toContainText("543.333");
  await expect(
    page.getByRole("button", { name: /Rute kurir terlatih/ }),
  ).toHaveCount(0);
  await reload(page);
  await expect(page.getByTestId("balance")).toContainText("543.333");
});
