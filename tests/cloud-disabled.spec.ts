import { test, expect } from "@playwright/test";
test("unconfigured cloud stays optional and gameplay saves without backend", async ({
  page,
}) => {
  const external: string[] = [];
  page.on("request", (request) => {
    if (
      /^https?:/.test(request.url()) &&
      !request.url().startsWith("http://127.0.0.1:5174")
    )
      external.push(request.url());
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Mulai perjalanan" }).click();
  await page.getByRole("button", { name: "Masuki Kampung" }).click();
  await expect(page.locator(".hud")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Akun & cloud save" }).click();
  await expect(
    page.getByText("Mode lokal aktif.", { exact: false }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Masuk", exact: true }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Kembali", exact: true }).click();
  await page.getByRole("button", { name: "Simpan progres" }).click();
  await expect(page.getByRole("status")).toContainText("tersimpan");
  expect(external).toEqual([]);
});
