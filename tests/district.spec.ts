import { test, expect, type Page } from "@playwright/test";
import { fresh } from "../packages/game-core/dist/index.js";
async function walk(page: Page, axis: "x" | "z", target: number) {
  const read = () =>
    page.locator(".minimap b").evaluate((el, a) => {
      const s = (el as HTMLElement).style;
      return a === "x"
        ? (parseFloat(s.left) - 50) / 2
        : (parseFloat(s.bottom) - 50) / 1.3;
    }, axis);
  const positive = target > (await read()),
    key = axis === "x" ? (positive ? "d" : "a") : positive ? "w" : "s";
  await page.keyboard.down(key);
  try {
    await expect
      .poll(
        async () =>
          positive ? (await read()) >= target : (await read()) <= target,
        { timeout: 20000, intervals: [50] },
      )
      .toBe(true);
  } finally {
    await page.keyboard.up(key);
  }
}
async function start(page: Page, low = false) {
  await page.goto("/");
  if (low) {
    await page.getByRole("button", { name: "Pengaturan", exact: true }).click();
    await page.getByLabel("Kualitas grafis").selectOption("low");
    await page.getByRole("button", { name: "Kembali", exact: true }).click();
  }
  await page.getByRole("button", { name: "Mulai perjalanan" }).click();
  await page.getByRole("button", { name: "Masuki Kampung" }).click();
  await expect(page.locator(".hud")).toBeVisible();
}
test("outer district destinations reachable, training persists and paid transit arrives safely", async ({
  page,
}) => {
  test.setTimeout(150000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await start(page, true);
  await walk(page, "z", -26);
  await walk(page, "x", -19.5);
  for (const [z, name] of [
    [-20, "Klinik Embun"],
    [-10, "Pustaka Akar"],
    [0, "Balai Warga"],
    [10, "Bengkel Karya"],
    [20, "Rumah Singgah"],
  ] as const) {
    await walk(page, "z", z);
    await expect(page.locator(".interact")).toContainText(name);
    if (name === "Pustaka Akar") {
      await page.locator(".interact").click();
      await page.getByRole("button", { name: /Belajar keuangan/ }).click();
      await expect(page.getByTestId("balance")).toContainText("495.000");
      await page.getByRole("button", { name: "Tutup", exact: true }).click();
    }
  }
  await page.screenshot({ path: "docs/screenshots/phase2-outer-district.png" });
  await walk(page, "z", 26);
  await walk(page, "x", 19.5);
  for (const [z, name] of [
    [20, "Halte Utara"],
    [5, "Halte Selatan"],
    [-8, "Lapangan Bugar"],
    [-20, "Pasar Kebun"],
  ] as const) {
    await walk(page, "z", z);
    await expect(page.locator(".interact")).toContainText(name);
  }
  await walk(page, "z", 5);
  await page.locator(".interact").click();
  await page.getByRole("button", { name: /Naik ke Halte Utara/ }).click();
  await expect(page.locator(".interact")).toContainText("Halte Utara");
  await expect(page.getByTestId("balance")).toContainText("490.000");
  await page.getByRole("button", { name: "Jeda", exact: true }).click();
  await page.getByRole("button", { name: "Simpan progres" }).click();
  await expect(page.locator(".toast")).toContainText("tersimpan");
  await page.reload();
  await page.getByRole("button", { name: "Lanjutkan", exact: true }).click();
  await expect(page.locator(".interact")).toContainText("Halte Utara");
  await page.getByRole("button", { name: "Ponsel", exact: true }).click();
  await page.getByRole("button", { name: "Jadwal", exact: true }).click();
  await expect(page.locator(".district-panel")).toContainText(
    "Manajemen keuangan: 10 XP",
  );
  expect(errors).toEqual([]);
});
test("evening resident conversation persists and daily reward cannot replay", async ({
  page,
}) => {
  await start(page);
  await page.getByRole("button", { name: "Jeda", exact: true }).click();
  const fixture = fresh();
  fixture.position = { x: -19.5, z: 0 };
  fixture.seconds = 2700;
  await page.locator("input[type=file]").setInputFiles({
    name: "evening-fixture.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(fixture)),
  });
  await expect(page.locator(".hud")).toBeVisible();
  await page.locator(".interact").click();
  await page.getByRole("button", { name: "Dengarkan cerita · Aruna" }).click();
  await expect(page.locator(".district-panel")).toContainText(
    "Aruna · Kedekatan: 5/100",
  );
  await page.getByRole("button", { name: "Dengarkan cerita · Aruna" }).click();
  await expect(page.locator(".district-notice")).toContainText(
    "Belum tersedia",
  );
  await page.screenshot({ path: "docs/screenshots/phase2-neighbours.png" });
  await page.getByRole("button", { name: "Tutup", exact: true }).click();
  await page.getByRole("button", { name: "Jeda", exact: true }).click();
  await page.getByRole("button", { name: "Simpan progres" }).click();
  await expect(page.locator(".toast")).toContainText("tersimpan");
  await page.reload();
  await page.getByRole("button", { name: "Lanjutkan", exact: true }).click();
  await page.locator(".interact").click();
  await expect(page.locator(".district-panel")).toContainText(
    "Aruna · Kedekatan: 5/100",
  );
});
