import { test, expect, type Page } from "@playwright/test";
const snapshot = async (page: Page) =>
  page.evaluate(
    () =>
      new Promise<{
        seconds: number;
        balance: number;
        position: { x: number; z: number };
      }>((resolve) => {
        const r = indexedDB.open("zero-to-empire");
        r.onsuccess = () => {
          const q = r.result
            .transaction("slots")
            .objectStore("slots")
            .get("current");
          q.onsuccess = () => {
            resolve(q.result);
            r.result.close();
          };
        };
      }),
  );
test("pause stops clock and input; JSON export/import and corrupt save recovery", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Mulai perjalanan" }).click();
  await page.getByRole("button", { name: "Masuki Kampung" }).click();
  await expect(page.locator(".hud")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Simpan progres" }).click();
  await expect(page.getByRole("status")).toHaveText("Progres tersimpan");
  const before = await snapshot(page);
  await page.keyboard.down("w");
  await page.waitForTimeout(1000);
  await page.keyboard.up("w");
  await page.getByRole("button", { name: "Simpan progres" }).click();
  const after = await snapshot(page);
  expect(after.seconds).toBe(before.seconds);
  expect(after.position).toEqual(before.position);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Ekspor save" }).click();
  const file = await download;
  const path = await file.path();
  expect(path).toBeTruthy();
  await page
    .locator("input[type=file]")
    .setInputFiles("tests/fixtures/corrupt.json");
  await expect(page.getByRole("status")).toContainText("rusak");
  await page.locator("input[type=file]").setInputFiles(path!);
  await expect(page.locator(".veil")).toHaveCount(0);
  await expect(page.getByTestId("balance")).toContainText("500.000");
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        const r = indexedDB.open("zero-to-empire");
        r.onsuccess = () => {
          const tx = r.result.transaction("slots", "readwrite");
          tx.objectStore("slots").put({ schemaVersion: 99 }, "current");
          tx.oncomplete = () => {
            r.result.close();
            resolve();
          };
        };
      }),
  );
  await page.reload();
  await page.getByRole("button", { name: "Lanjutkan", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("rusak");
  await page.getByRole("button", { name: "Muat permainan" }).click();
  await page.getByRole("button", { name: "Pulihkan cadangan" }).click();
  await expect(page.getByTestId("balance")).toContainText("500.000");
  await page.reload();
  await page.getByRole("button", { name: "Lanjutkan", exact: true }).click();
  await expect(page.getByTestId("balance")).toContainText("500.000");
});
