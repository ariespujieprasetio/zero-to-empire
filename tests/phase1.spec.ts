import { test, expect } from "@playwright/test";
test("park rest and sprint work in the physical district", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Mulai perjalanan" }).click();
  await page.getByRole("button", { name: "Masuki Kampung" }).click();
  await expect(page.locator(".hud")).toBeVisible();
  await page.keyboard.down("a");
  try {
    await expect(page.locator(".interact")).toContainText("Taman Sore");
  } finally {
    await page.keyboard.up("a");
  }
  await expect(page.locator(".interact")).toContainText("Taman Sore");
  await page.keyboard.press("f");
  await page.getByRole("button", { name: "Istirahat 30 menit" }).click();
  await page.getByRole("button", { name: "Tutup", exact: true }).click();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Kembali ke jalan aman" }).click();
  await page.getByRole("button", { name: "Lari", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Sprint", exact: true }),
  ).toBeVisible();
  await page.keyboard.down("w");
  try {
    await expect
      .poll(
        () =>
          page
            .locator(".minimap b")
            .evaluate(
              (el) => (parseFloat((el as HTMLElement).style.bottom) - 50) / 1.3,
            ),
        { timeout: 5000, intervals: [50] },
      )
      .toBeGreaterThan(-4.5);
  } finally {
    await page.keyboard.up("w");
  }
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Simpan progres" }).click();
  await expect(page.getByRole("status")).toContainText("tersimpan");
  const snapshot = await page.evaluate(
    () =>
      new Promise<{ seconds: number; position: { z: number }; energy: number }>(
        (resolve) => {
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
        },
      ),
  );
  expect(snapshot.seconds).toBeGreaterThan(1275);
  expect(snapshot.position.z).toBeGreaterThan(-5);
  expect(snapshot.energy).toBeLessThan(100);
});
test("main menu account/load, guest creation, functional bank and recovery", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.screenshot({ path: "docs/screenshots/phase1-menu.png" });
  await page.getByRole("button", { name: "Masuk / Daftar" }).click();
  await expect(
    page.getByText("Mode lokal aktif.", { exact: false }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Kembali", exact: true }).click();
  await page.getByRole("button", { name: "Muat permainan" }).click();
  await expect(page.getByLabel("Impor save")).toBeVisible();
  await page.getByRole("button", { name: "Kembali", exact: true }).click();
  await page.getByRole("button", { name: "Main sebagai tamu" }).click();
  await page.getByLabel("Nama karakter dewasa (21+)").fill("Nara");
  await page.getByLabel("Warna kulit").selectOption("deep");
  await page
    .getByRole("combobox", { name: "Rambut", exact: true })
    .selectOption("long");
  await page.getByRole("button", { name: "Masuki Kampung" }).click();
  await expect(page.locator(".hud")).toBeVisible();
  await page.keyboard.press("Tab");
  await page.getByRole("button", { name: "NusaBank", exact: false }).click();
  await page.getByRole("button", { name: "Setor ke bank" }).click();
  await expect(page.getByTestId("savings")).toContainText("50.000");
  await expect(page.getByTestId("balance")).toContainText("450.000");
  await page.screenshot({ path: "docs/screenshots/phase1-bank.png" });
  await page.getByRole("button", { name: "Tarik ke dompet" }).click();
  await expect(page.getByTestId("balance")).toContainText("500.000");
  await page
    .getByRole("button", { name: "Peta lingkungan", exact: true })
    .click();
  await expect(
    page.getByRole("img", { name: "Peta lingkungan" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Jadwal", exact: true }).click();
  await expect(page.getByText("Warung Pagi:", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "Tutup", exact: true }).click();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Kembali ke jalan aman" }).click();
  await expect(page.locator(".hud")).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Lanjutkan", exact: true }).click();
  await expect(page.getByTestId("balance")).toContainText("500.000");
  expect(errors).toEqual([]);
});
