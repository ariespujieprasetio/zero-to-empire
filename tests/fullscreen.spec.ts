import { test, expect } from "@playwright/test";

test("fullscreen enters from menu and exits from gameplay", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Layar penuh", exact: true }).click();
  await expect
    .poll(() => page.evaluate(() => !!document.fullscreenElement))
    .toBe(true);
  await expect(
    page.getByRole("button", { name: "Keluar layar penuh" }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Mulai perjalanan" }).click();
  await page.getByRole("button", { name: "Masuki Kampung" }).click();
  await expect(page.locator(".hud")).toBeVisible();
  await page.getByRole("button", { name: "Keluar layar penuh" }).click();
  await expect
    .poll(() => page.evaluate(() => !!document.fullscreenElement))
    .toBe(false);
  await page.getByRole("button", { name: "Layar penuh", exact: true }).click();
  await expect
    .poll(() => page.evaluate(() => !!document.fullscreenElement))
    .toBe(true);
  await page.evaluate(() => document.exitFullscreen());
  await expect(
    page.getByRole("button", { name: "Layar penuh", exact: true }),
  ).toHaveAttribute("aria-pressed", "false");
});

test("unsupported and rejected fullscreen show feedback without crashing", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() =>
    Object.defineProperty(document, "fullscreenEnabled", {
      configurable: true,
      value: false,
    }),
  );
  await page.getByRole("button", { name: "Layar penuh", exact: true }).click();
  await expect(page.locator(".toast")).toContainText("belum mendukung");
  await page.evaluate(() => {
    Object.defineProperty(document, "fullscreenEnabled", {
      configurable: true,
      value: true,
    });
    document.documentElement.requestFullscreen = () =>
      Promise.reject(new Error("denied"));
  });
  await page.getByRole("button", { name: "Layar penuh", exact: true }).click();
  await expect(page.locator(".toast")).toContainText("tidak dapat");
  await expect(
    page.getByRole("button", { name: "Layar penuh", exact: true }),
  ).toBeEnabled();
});
