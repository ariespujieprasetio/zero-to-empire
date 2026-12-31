import { test, expect } from "@playwright/test";

test("quality changes restore materials and preserve gameplay/save after batching", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.getByRole("button", { name: "Mulai perjalanan" }).click();
  await page.getByRole("button", { name: "Masuki Kampung" }).click();
  await expect(page.locator(".hud")).toBeVisible();
  for (const quality of ["low", "high", "medium", "low"]) {
    await page.getByRole("button", { name: "Jeda", exact: true }).click();
    await page.getByRole("button", { name: "Pengaturan", exact: true }).click();
    await page.getByLabel("Kualitas grafis").selectOption(quality);
    await expect(page.getByLabel("Kualitas grafis")).toHaveValue(quality);
    await page.getByRole("button", { name: "Kembali", exact: true }).click();
    await page
      .getByRole("button", { name: "Kembali ke kota", exact: true })
      .click();
    await expect(page.locator(".hud")).toBeVisible();
    await page.getByRole("button", { name: "Kamera", exact: true }).click();
  }
  await page.getByRole("button", { name: "Jeda", exact: true }).click();
  await expect(page.locator(".toast")).toHaveCount(0);
  await page.getByRole("button", { name: "Simpan progres" }).click();
  await expect(page.locator(".toast")).toContainText("tersimpan");
  // A second identical confirmation must get its own full display lifetime.
  await page.waitForTimeout(2800);
  await page.getByRole("button", { name: "Simpan progres" }).click();
  await page.waitForTimeout(1000);
  await expect(page.locator(".toast")).toContainText("tersimpan");
  await page.reload();
  await page.getByRole("button", { name: "Lanjutkan", exact: true }).click();
  await expect(page.locator(".hud")).toBeVisible();
  await page.getByRole("button", { name: "Jeda", exact: true }).click();
  await page.getByRole("button", { name: "Pengaturan", exact: true }).click();
  await expect(page.getByLabel("Kualitas grafis")).toHaveValue("low");
  expect(errors).toEqual([]);
});
