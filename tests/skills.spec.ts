import { test, expect } from "@playwright/test";
import { fresh, careerState } from "../packages/game-core/dist/index.js";

for (const mobile of [false, true]) {
  test(`specialist wages and eight skills survive reload (${mobile ? "touch" : "desktop"})`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: mobile
        ? { width: 844, height: 390 }
        : { width: 1366, height: 768 },
      isMobile: mobile,
      hasTouch: mobile,
    });
    try {
      const page = await context.newPage();
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto("http://127.0.0.1:5174/");
      await page.getByRole("button", { name: "Mulai perjalanan" }).click();
      await page.getByRole("button", { name: "Masuki Kampung" }).click();
      await expect(page.locator(".hud")).toBeVisible();
      await page.getByRole("button", { name: "Jeda", exact: true }).click();
      const fixture = fresh();
      fixture.position = { x: 3.4, z: -21 };
      fixture.careers = careerState(fixture);
      fixture.careers.employed = "sales";
      fixture.careers.progress.sales.mastery = 12;
      await page
        .locator("input[type=file]")
        .setInputFiles({
          name: "specialist-fixture.json",
          mimeType: "application/json",
          buffer: Buffer.from(JSON.stringify(fixture)),
        });
      await expect(page.locator(".hud")).toBeVisible();
      await page.locator(".interact").click();
      await expect(page.locator(".specialist-requirements")).toContainText(
        "Terbuka",
      );
      const routine = page.getByRole("button", { name: /Rutinitas terlatih/ });
      if (mobile) await routine.tap();
      else await routine.click();
      await page
        .getByRole("button", { name: "Evaluasi dan terima upah" })
        .click();
      await expect(page.getByTestId("balance")).toContainText("555.000");
      await page.getByRole("button", { name: "Tutup", exact: true }).click();
      await page.getByRole("button", { name: "Jeda", exact: true }).click();
      await page.getByRole("button", { name: "Simpan progres" }).click();
      await expect(page.locator(".toast")).toContainText("tersimpan");
      await page.reload();
      await page
        .getByRole("button", { name: "Lanjutkan", exact: true })
        .click();
      await expect(page.getByTestId("balance")).toContainText("555.000");
      await page.getByRole("button", { name: "Ponsel", exact: true }).click();
      await page.getByRole("button", { name: "Profil pemain", exact: true }).click();
      const profile = page.getByRole("region", { name: "Delapan skill" });
      await expect(profile.locator("b")).toHaveCount(8);
      await expect(profile).toContainText("Pemasaran: 26 XP");
      await expect(profile).toContainText("Negosiasi: 26 XP");
      await page.screenshot({
        path: `docs/screenshots/phase2-skills-${mobile ? "mobile" : "desktop"}.png`,
      });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ),
      ).toBe(false);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}
