import { test, expect, type Page } from "@playwright/test";
const start = async (page: Page) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Mulai perjalanan" }).click();
  await page.getByRole("button", { name: "Masuki Kampung" }).click();
  await expect(page.locator(".hud")).toBeVisible();
  const skip = page.getByRole("button", { name: "Sembunyikan panduan" });
  if (await skip.isVisible()) await skip.click();
};
const move = async (page: Page, key: string, ms: number) => {
  await page.keyboard.down(key);
  await page.waitForTimeout(ms);
  await page.keyboard.up(key);
};
// Navigate using the rendered minimap feedback instead of assuming wall-clock
// key holds always produce the same distance on a busy machine.
const moveTo = async (page: Page, axis: "x" | "z", target: number) => {
  const coordinate = () =>
    page.locator(".minimap b").evaluate((el, axis) => {
      const style = (el as HTMLElement).style;
      return axis === "x"
        ? (parseFloat(style.left) - 50) / 2
        : (parseFloat(style.bottom) - 50) / 1.3;
    }, axis);
  const initial = await coordinate();
  const positive = target > initial;
  const key = axis === "x" ? (positive ? "d" : "a") : positive ? "w" : "s";
  await page.keyboard.down(key);
  try {
    await expect
      .poll(
        async () =>
          positive
            ? (await coordinate()) >= target
            : (await coordinate()) <= target,
        { timeout: 15000, intervals: [50] },
      )
      .toBe(true);
  } finally {
    await page.keyboard.up(key);
  }
};
test("desktop real world courier, food, rent, persistence, cameras and collision", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 1366, height: 768 });
  await start(page);
  await moveTo(page, "z", -3);
  await moveTo(page, "x", -3.4);
  await expect(page.locator(".interact")).toContainText("Kedai Sela");
  await page.keyboard.press("f");
  await page.getByRole("button", { name: "Lamar kurir", exact: true }).click();
  await page.getByRole("button", { name: "Ambil paket", exact: true }).click();
  await page.getByRole("button", { name: "Beli nasi" }).click();
  await page.getByRole("button", { name: "Tutup", exact: true }).click();
  await page.keyboard.press("Tab");
  await page.getByRole("button", { name: "Makan bekal" }).click();
  await page.getByRole("button", { name: "Jeda / lanjut tugas" }).click();
  await expect(page.locator(".objective")).toContainText("dijeda");
  await page.getByRole("button", { name: "Jeda / lanjut tugas" }).click();
  await page.getByRole("button", { name: "Tutup", exact: true }).click();
  await moveTo(page, "x", 3.4);
  await moveTo(page, "z", 17);
  await expect(page.locator(".interact")).toContainText("Depot Ranting");
  await page.keyboard.press("f");
  await page.getByRole("button", { name: "Serahkan paket" }).click();
  await expect(page.getByTestId("balance")).toContainText("547.000");
  await expect(
    page.getByRole("button", { name: "Serahkan paket" }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Tutup", exact: true }).click();
  await page.keyboard.press("c");
  await page.screenshot({ path: "docs/screenshots/desktop-first-person.png" });
  await page.keyboard.press("c");
  await moveTo(page, "z", -8);
  await expect(page.locator(".interact")).toContainText("Kos Teduh");
  await page.keyboard.press("f");
  await page.getByRole("button", { name: "Sewa 7 hari" }).click();
  await page.getByRole("button", { name: "Tidur 8 jam" }).click();
  await expect(page.getByTestId("balance")).toContainText("397.000");
  await page.getByRole("button", { name: "Tutup", exact: true }).click();
  await move(page, "d", 3000);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Simpan progres" }).click();
  await expect(page.locator(".toast")).toContainText("tersimpan");
  const saved = await page.evaluate(
    () =>
      new Promise<Record<string, unknown>>((resolve) => {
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
  expect((saved.position as { x: number }).x).toBeLessThan(5.7);
  expect(saved.deliveries).toBe(1);
  await page.reload();
  await page.getByRole("button", { name: "Lanjutkan", exact: true }).click();
  await expect(page.getByTestId("balance")).toContainText("397.000");
  await page.screenshot({ path: "docs/screenshots/desktop.png" });
  expect(errors).toEqual([]);
});
test("touch viewport joystick, camera, interaction, settings and layout", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await start(page);
  const joystick = page.locator(".joystick");
  await expect(joystick).toBeVisible();
  const box = (await joystick.boundingBox())!;
  await page.touchscreen.tap(box.x + 55, box.y + 10);
  // Hold a genuine touch through CDP so pointer capture and move can be exercised.
  const cdp = await context.newCDPSession(page);
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: box.x + 55, y: box.y + 10 }],
  });
  await page.waitForTimeout(1750);
  await expect(joystick).toHaveCSS("--stick-y", "-32px");
  await expect(joystick.locator("span")).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, -32)");
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: box.x + 10, y: box.y + 55 }],
  });
  await page.waitForTimeout(850);
  await expect(joystick).toHaveCSS("--stick-x", "-32px");
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await expect(page.locator(".interact")).toContainText("Kedai Sela");
  await expect(joystick.locator("span")).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchStart", touchPoints: [{ x: box.x + 55, y: box.y + 55 }],
  });
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchMove", touchPoints: [{ x: box.x + 90, y: box.y + 20 }],
  });
  expect(await joystick.locator("span").evaluate(el => getComputedStyle(el).transform)).not.toBe("matrix(1, 0, 0, 1, 0, 0)");
  await cdp.send("Input.dispatchTouchEvent", { type: "touchCancel", touchPoints: [] });
  await expect(joystick.locator("span")).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");
  await page.locator(".interact").tap();
  await page.getByRole("button", { name: "Lamar kurir", exact: true }).tap();
  await page.getByRole("button", { name: "Tutup", exact: true }).tap();
  await page.getByRole("button", { name: "Kamera", exact: true }).tap();
  await page.screenshot({ path: "docs/screenshots/mobile.png" });
  await page.getByRole("button", { name: "Jeda", exact: true }).tap();
  await page.getByRole("button", { name: "Pengaturan" }).tap();
  await page.getByLabel("Bahasa").selectOption("en");
  await expect(page.getByRole("heading", { name: "Settings" })).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  expect(errors).toEqual([]);
  await context.close();
});
