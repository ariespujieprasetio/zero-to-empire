import { test, expect, type Page } from "@playwright/test";
import {
  fresh,
  transact,
  progressionCommand,
  progression,
  residentAt,
  type GameState,
  type ProgressAction,
} from "../packages/game-core/dist/index.js";
async function load(page: Page, s: GameState) {
  await page.goto("http://127.0.0.1:5174/");
  await page.getByRole("button", { name: "Mulai perjalanan" }).click();
  await page.getByRole("button", { name: "Masuki Kampung" }).click();
  await expect(page.locator(".hud")).toBeVisible();
  await page.getByRole("button", { name: "Jeda", exact: true }).click();
  await page.locator("input[type=file]").setInputFiles({
    name: "phase4-fixture.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(s)),
  });
  await expect(page.locator(".hud")).toBeVisible();
}
function fixture() {
  const s = fresh();
  transact(s, "phase4-test-funds", 10000000, "test-fixture");
  return s;
}
const run = (s: GameState, action: ProgressAction) => {
  if (!progressionCommand(s, progression(s).revision, action))
    throw new Error(JSON.stringify(action));
};
async function reload(page: Page) {
  await page.getByRole("button", { name: "Tutup", exact: true }).click();
  await page.getByRole("button", { name: "Jeda", exact: true }).click();
  await page
    .getByRole("button", { name: "Simpan progres", exact: true })
    .click();
  await expect(page.locator(".toast")).toContainText("tersimpan");
  await page.reload();
  await page.getByRole("button", { name: "Lanjutkan", exact: true }).click();
  await expect(page.locator(".hud")).toBeVisible();
}
for (const mobile of [false, true])
  test(`owned vehicle drives and persists (${mobile ? "touch" : "desktop"})`, async ({
    browser,
  }) => {
    const context = await browser.newContext(
      mobile
        ? {
            viewport: { width: 844, height: 390 },
            isMobile: true,
            hasTouch: true,
          }
        : {},
    );
    const page = await context.newPage(),
      errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    try {
      const s = fixture();
      s.position = { x: -19.5, z: 10 };
      await load(page, s);
      await page
        .getByRole("button", { name: "Kehidupan", exact: true })
        .click();
      await page
        .getByRole("button", { name: "Beli Sepeda", exact: true })
        .click();
      await page
        .getByRole("button", { name: "Naik Sepeda", exact: true })
        .click();
      await page.getByRole("button", { name: "Tutup", exact: true }).click();
      await expect(page.getByTestId("driving-status")).toContainText("bicycle");
      if (mobile) {
        const box = (await page.locator(".joystick").boundingBox())!,
          cdp = await context.newCDPSession(page);
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchStart",
          touchPoints: [{ x: box.x + box.width / 2 + 10, y: box.y + 10 }],
        });
        await page.waitForTimeout(900);
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchEnd",
          touchPoints: [],
        });
      } else {
        await page.keyboard.down("w");
        await page.waitForTimeout(900);
        await page.keyboard.up("w");
      }
      await expect
        .poll(() =>
          page
            .locator(".minimap b")
            .evaluate(
              (el) => (parseFloat((el as HTMLElement).style.bottom) - 50) / 1.3,
            ),
        )
        .toBeGreaterThan(11);
      await page.screenshot({
        path: `docs/screenshots/phase4-driving-${mobile ? "mobile" : "desktop"}.png`,
      });
      await page
        .getByRole("button", { name: "Kehidupan", exact: true })
        .click();
      await page
        .getByRole("button", { name: "Turun kendaraan", exact: true })
        .click();
      await reload(page);
      await page
        .getByRole("button", { name: "Kehidupan", exact: true })
        .click();
      await expect(
        page.getByRole("button", { name: "Naik Sepeda", exact: true }),
      ).toBeVisible();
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
test("property interior, household supplies and harbour return survive save/reload", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const s = fixture();
  s.deliveries = 3;
  s.position = { x: 19.5, z: 5 };
  await load(page, s);
  await page.getByRole("button", { name: "Kehidupan", exact: true }).click();
  await page
    .getByRole("button", { name: "Berangkat ke teluk", exact: true })
    .click();
  await expect(
    page.getByRole("region", { name: "Kehidupan & perjalanan" }),
  ).toContainText("Area: Teluk Ranting");
  await page.getByRole("button", { name: "Tutup", exact: true }).click();
  await page.keyboard.down("w");
  await expect
    .poll(
      () =>
        page
          .locator(".minimap b")
          .evaluate(
            (el) => (parseFloat((el as HTMLElement).style.bottom) - 50) / 1.3,
          ),
      { timeout: 15000 },
    )
    .toBeGreaterThan(-3.2);
  await page.keyboard.up("w");
  await page.keyboard.down("d");
  await expect
    .poll(
      () =>
        page
          .locator(".minimap b")
          .evaluate(
            (el) => (parseFloat((el as HTMLElement).style.left) - 50) / 2,
          ),
      { timeout: 15000 },
    )
    .toBeGreaterThan(4.2);
  await page.keyboard.up("d");
  await page.screenshot({ path: "docs/screenshots/phase4-harbor.png" });
  await page.getByRole("button", { name: "Kehidupan", exact: true }).click();
  await page
    .getByRole("button", { name: "Beli Apartemen teluk", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Masuk Apartemen teluk", exact: true })
    .click();
  await expect(
    page.getByRole("region", { name: "Kehidupan & perjalanan" }),
  ).toContainText("Area: Interior rumah");
  await page
    .getByRole("button", { name: "Beli 7 bekal Rp35.000", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Istirahat di rumah · 8 jam", exact: true })
    .click();
  await reload(page);
  await page.screenshot({ path: "docs/screenshots/phase4-home.png" });
  await page.getByRole("button", { name: "Kehidupan", exact: true }).click();
  await expect(
    page.getByRole("region", { name: "Kehidupan & perjalanan" }),
  ).toContainText("Persediaan rumah: 6");
  await page.getByRole("button", { name: "Keluar rumah", exact: true }).click();
  await page
    .getByRole("button", { name: "Pulihkan posisi aman", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Pulang ke kampung", exact: true })
    .click();
  await expect(
    page.getByRole("region", { name: "Kehidupan & perjalanan" }),
  ).toContainText("Area: Kampung Residence");
  expect(errors).toEqual([]);
});
test("adult relationship persists across save/reload", async ({ page }) => {
  const s = fixture();
  s.position = { x: 5, z: -8 };
  run(s, { type: "buyHome", home: "townhouse" });
  s.seconds = 2700;
  s.district = {
    training: { finance: 0, technical: 0 },
    visits: {},
    bonds: { "resident-1": 80 },
  };
  const npc = residentAt(s.seconds, 1);
  s.position = { x: npc.x, z: npc.z };
  await load(page, s);
  await page.getByRole("button", { name: "Kehidupan", exact: true }).click();
  await page
    .getByRole("button", { name: "Ajukan hubungan · Bima", exact: true })
    .click();
  await expect(
    page.getByRole("region", { name: "Kehidupan & perjalanan" }),
  ).toContainText("Pasangan: Bima");
  await reload(page);
  await page.getByRole("button", { name: "Kehidupan", exact: true }).click();
  await expect(
    page.getByRole("region", { name: "Kehidupan & perjalanan" }),
  ).toContainText("Berpacaran");
});
test("married household can adopt, spend family time and retain the child after reload", async ({
  page,
}) => {
  const s = fixture();
  s.position = { x: 5, z: -8 };
  run(s, { type: "buyHome", home: "townhouse" });
  s.seconds = 2700;
  s.district = {
    training: { finance: 0, technical: 0 },
    visits: {},
    bonds: { "resident-1": 80 },
  };
  let npc = residentAt(s.seconds, 1);
  s.position = { x: npc.x, z: npc.z };
  run(s, { type: "social", id: "resident-1", choice: "date" });
  s.seconds += 3 * 3600;
  npc = residentAt(s.seconds, 1);
  s.position = { x: npc.x, z: npc.z };
  run(s, { type: "marry" });
  s.seconds += 3 * 3600;
  s.position = { x: 5, z: -8 };
  run(s, { type: "enterHome", home: "townhouse" });
  run(s, { type: "supplies" });
  await load(page, s);
  await page.getByRole("button", { name: "Kehidupan", exact: true }).click();
  await page
    .getByRole("button", { name: "Sepakati adopsi anak", exact: true })
    .click();
  await page
    .getByRole("button", {
      name: "Waktu keluarga · 1 jam · 1 bekal",
      exact: true,
    })
    .click();
  await expect(
    page.getByRole("region", { name: "Kehidupan & perjalanan" }),
  ).toContainText("Persediaan rumah: 6");
  await reload(page);
  await page.screenshot({ path: "docs/screenshots/phase4-family.png" });
  await page.getByRole("button", { name: "Kehidupan", exact: true }).click();
  await expect(
    page.getByRole("region", { name: "Kehidupan & perjalanan" }),
  ).toContainText("satu anak angkat");
});
