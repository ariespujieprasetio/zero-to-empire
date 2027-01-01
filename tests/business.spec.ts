import { test, expect } from "@playwright/test";
import { fresh, BUSINESSES, type BusinessKind } from "../packages/game-core/dist/index.js";

for (const kind of ["coffee", "market", "laundry"] as BusinessKind[]) {
  test(`${kind} owner operation, IndexedDB reload and phone report`, async ({ browser }) => {
    const context = await browser.newContext(kind === "laundry" ? { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true } : {});
    const page = await context.newPage(), errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    try {
      await page.goto("http://127.0.0.1:5174/");
      await page.getByRole("button", { name: "Mulai perjalanan" }).click();
      await page.getByRole("button", { name: "Masuki Kampung" }).click();
      await expect(page.locator(".hud")).toBeVisible();
      const s = fresh(), site = BUSINESSES[kind];
      s.position = { x: site.x < 0 ? site.x + 2 : site.x - 2, z: site.z };
      await page.getByRole("button", { name: "Jeda", exact: true }).click();
      await page.locator("input[type=file]").setInputFiles({ name: "business-fixture.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(s)) });
      await expect(page.locator(".hud")).toBeVisible();
      await page.locator(".interact").click();
      const panel = page.getByRole("region", { name: "Usaha", exact: true });
      await panel.getByLabel("Jumlah modal / transfer").fill("300000");
      await panel.getByRole("button", { name: "Buka usaha", exact: true }).click();
      await expect(page.getByTestId("balance")).toContainText("200.000");
      await panel.getByRole("button", { name: /Beli peralatan/ }).click();
      const inputs = kind === "coffee" ? ["Biji kopi", "Susu"] : kind === "market" ? ["Air mineral", "Camilan"] : ["Deterjen", "Kemasan"];
      for (const input of inputs) await panel.getByRole("button", { name: new RegExp(`Ekspres 10 ${input}`) }).click();
      await panel.getByRole("button", { name: "Terima stok", exact: true }).click();
      await panel.getByRole("button", { name: "Mulai sesi pemilik", exact: true }).click();
      await expect(panel).toContainText("Langkah 0/3");
      await page.getByRole("button", { name: "Tutup", exact: true }).click();
      await page.getByRole("button", { name: "Jeda", exact: true }).click();
      await page.getByRole("button", { name: "Simpan progres", exact: true }).click();
      await expect(page.locator(".toast")).toContainText("tersimpan");
      await page.reload();
      await page.getByRole("button", { name: "Lanjutkan", exact: true }).click();
      await expect(page.locator(".hud")).toBeVisible();
      await page.locator(".interact").click();
      await expect(panel).toContainText("Langkah 0/3");
      const steps = kind === "coffee" ? ["Espresso", "Susu", "Sajikan"] : kind === "market" ? ["Pindai air", "Pindai 2 camilan"] : ["Pisahkan warna", "Cuci", "Tunggu mesin selesai", "Keringkan & kemas"];
      for (const name of steps) await panel.getByRole("button", { name, exact: true }).click();
      if (kind === "market") {
        await panel.getByLabel("Kembalian", { exact: true }).fill("35000");
        await panel.getByRole("button", { name: "Konfirmasi kembalian", exact: true }).click();
      }
      await panel.getByRole("button", { name: "Selesaikan penjualan", exact: true }).click();
      await expect(panel).not.toContainText("Langkah 3/3");
      await page.getByRole("button", { name: "Tutup", exact: true }).click();
      await page.screenshot({ path: `docs/screenshots/phase3-${kind}-world.png` });
      await page.getByRole("button", { name: "Ponsel", exact: true }).click();
      await page.getByRole("button", { name: "Usaha", exact: true }).click();
      await panel.getByRole("button", { name: kind === "coffee" ? "Kedai kopi" : kind === "market" ? "Minimarket" : "Laundry", exact: true }).click();
      await expect(panel).toContainText("Laporan kumulatif");
      await page.screenshot({ path: `docs/screenshots/phase3-${kind}-report.png` });
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
      expect(errors).toEqual([]);
    } finally { await context.close(); }
  });
}
