import { test, expect, type Page } from "@playwright/test";

test("touch workplace recipe and wage panel fit landscape mobile", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("http://127.0.0.1:5174/");
    await page.getByRole("button", { name: "Mulai perjalanan" }).tap();
    await page.getByRole("button", { name: "Masuki Kampung" }).tap();
    await expect(page.locator(".hud")).toBeVisible();
    await walk(page, "z", -3);
    await walk(page, "x", -3.4);
    await page.locator(".interact").tap();
    await page.getByTestId("interview-careful").tap();
    await page.getByRole("button", { name: "Mulai shift manual" }).tap();
    await page.locator(".work-task").scrollIntoViewIfNeeded();
    await page.screenshot({ path: "docs/screenshots/phase2-mobile-task.png" });
    for (const name of ["Espresso", "Susu", "Busa susu"])
      await page.getByRole("button", { name, exact: true }).tap();
    await page.getByRole("button", { name: "Evaluasi dan terima upah" }).tap();
    await expect(page.getByTestId("balance")).toContainText("545.000");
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
async function walk(page: Page, axis: "x" | "z", target: number) {
  const read = () =>
    page.locator(".minimap b").evaluate((el, axis) => {
      const style = (el as HTMLElement).style;
      return axis === "x"
        ? (parseFloat(style.left) - 50) / 2
        : (parseFloat(style.bottom) - 50) / 1.3;
    }, axis);
  const positive = target > (await read());
  await page.keyboard.down(
    axis === "x" ? (positive ? "d" : "a") : positive ? "w" : "s",
  );
  try {
    await expect
      .poll(
        async () =>
          positive ? (await read()) >= target : (await read()) <= target,
        { timeout: 20000, intervals: [50] },
      )
      .toBe(true);
  } finally {
    await page.keyboard.up(
      axis === "x" ? (positive ? "d" : "a") : positive ? "w" : "s",
    );
  }
}
const careers = [
  {
    name: "barista",
    x: -3.4,
    z: -3,
    answers: ["Espresso", "Susu", "Busa susu"],
    balance: "545.000",
  },
  {
    name: "warehouse",
    x: 3.4,
    z: 17,
    answers: ["Rak berlapis pelindung", "Ruang dingin", "Rak kering"],
    balance: "550.000",
  },
  {
    name: "sales",
    x: 3.4,
    z: -21,
    answers: [
      "Payung · Rp25.000",
      "Buku catatan · Rp10.000",
      "Tas kain · Rp20.000",
    ],
    balance: "555.000",
  },
  {
    name: "cashier",
    x: -3.4,
    z: 10,
    answers: ["32000", "23000", "16000"],
    balance: "548.000",
  },
];
for (const job of careers)
  test(`physical ${job.name} shift, save resume and exactly-once payout`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/");
    await page.getByRole("button", { name: "Mulai perjalanan" }).click();
    await page.getByRole("button", { name: "Masuki Kampung" }).click();
    await expect(page.locator(".hud")).toBeVisible();
    await walk(page, "z", job.z);
    await walk(page, "x", job.x);
    await page.locator(".interact").click();
    await page.getByTestId("interview-careless").click();
    await expect(page.locator(".career-notice")).not.toBeEmpty();
    await expect(
      page.getByRole("button", { name: "Mulai shift manual" }),
    ).toHaveCount(0);
    await page.getByTestId("interview-careful").click();
    await page.getByRole("button", { name: "Mulai shift manual" }).click();
    for (let i = 0; i < 3; i++) {
      if (job.name === "cashier") {
        await page.getByLabel("Kembalian (Rupiah)").fill(job.answers[i]);
        await page.getByRole("button", { name: "Serahkan kembalian" }).click();
      } else
        await page
          .getByRole("button", { name: job.answers[i], exact: true })
          .click();
      if (i === 0) {
        await expect(page.locator(".work-task")).toContainText("Tugas: 2/3");
        // Explicit save completion before immediate reload; no game-state injection.
        await page.getByRole("button", { name: "Tutup", exact: true }).click();
        await page.getByRole("button", { name: "Jeda", exact: true }).click();
        await page
          .getByRole("button", { name: "Simpan progres", exact: true })
          .click();
        await expect(page.locator(".toast")).toContainText("tersimpan");
        await page.reload();
        await page
          .getByRole("button", { name: "Lanjutkan", exact: true })
          .click();
        await expect(page.locator(".hud")).toBeVisible();
        await page.locator(".interact").click();
        await expect(page.locator(".work-task")).toContainText("Tugas: 2/3");
      }
    }
    await page
      .getByRole("button", { name: "Evaluasi dan terima upah" })
      .click();
    await expect(page.getByTestId("balance")).toContainText(job.balance);
    await expect(
      page.getByRole("button", { name: "Evaluasi dan terima upah" }),
    ).toHaveCount(0);
    await expect(page.locator(".career-result")).toContainText("Benar 3/3");
    await page.locator(".career-result").scrollIntoViewIfNeeded();
    await page.screenshot({ path: `docs/screenshots/phase2-${job.name}.png` });
    expect(errors).toEqual([]);
  });
