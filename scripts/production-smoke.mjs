import { chromium } from "@playwright/test";
import { preview } from "vite";
import fs from "node:fs";
const server = await preview({
  root: "apps/frontend",
  preview: { host: "127.0.0.1", port: 4173, strictPort: true },
});
const browser = await chromium.launch({ channel: "chrome", headless: true });
let diagnosticPage;
const errors = [];
try {
  const page = await browser.newPage({
    viewport: { width: 1366, height: 768 },
  });
  diagnosticPage = page;
  page.on("requestfailed", (request) =>
    console.error(
      "Request failed:",
      request.url(),
      request.failure()?.errorText,
    ),
  );
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  const start = Date.now();
  await page.goto("http://127.0.0.1:4173/");
  await page.getByRole("button", { name: "Mulai perjalanan" }).click();
  await page.getByRole("button", { name: "Masuki Kampung" }).click();
  await page.locator(".hud").waitFor();
  const bootMs = Date.now() - start;
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller)
      await new Promise((resolve) =>
        navigator.serviceWorker.addEventListener("controllerchange", resolve, {
          once: true,
        }),
      );
  });
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Simpan progres" }).click();
  await page
    .getByRole("status")
    .filter({ hasText: "Progres tersimpan" })
    .waitFor();
  await page.context().setOffline(true);
  await page.reload();
  await page.getByRole("button", { name: "Lanjutkan", exact: true }).click();
  await page.locator(".hud").waitFor();
  const samples = await page.evaluate(
    () =>
      new Promise((resolve) => {
        const values = [];
        let previous = performance.now();
        function next(now) {
          values.push(now - previous);
          previous = now;
          if (values.length < 180) requestAnimationFrame(next);
          else resolve(values.slice(1));
        }
        requestAnimationFrame(next);
      }),
  );
  samples.sort((a, b) => a - b);
  await page.keyboard.down("w");
  await page.waitForTimeout(1750);
  await page.keyboard.up("w");
  await page.keyboard.down("a");
  await page.waitForTimeout(850);
  await page.keyboard.up("a");
  await page.mouse.move(950, 400);
  await page.mouse.down();
  await page.mouse.move(570, 400, { steps: 15 });
  await page.mouse.up();
  await page.waitForTimeout(200);
  await page.screenshot({ path: "docs/screenshots/coffee-art-pass.png" });
  const report = {
    date: new Date().toISOString(),
    browser: browser.version(),
    environment:
      "Windows local headless Chrome, desktop viewport, no network throttling; not a phone benchmark",
    offlineReloadAndContinue: true,
    bootToHudMs: bootMs,
    sampleFrames: samples.length,
    medianFrameMs: samples[Math.floor(samples.length * 0.5)],
    p95FrameMs: samples[Math.floor(samples.length * 0.95)],
    consoleErrors: errors,
  };
  fs.writeFileSync(
    "docs/production-smoke.json",
    JSON.stringify(report, null, 2) + "\n",
  );
  console.log(JSON.stringify(report, null, 2));
  if (errors.length) process.exitCode = 1;
} catch (error) {
  console.error("Production smoke failure:", error.message, errors);
  if (diagnosticPage) {
    console.error(
      (await diagnosticPage.locator("body").innerText()).slice(0, 2000),
    );
    await diagnosticPage.screenshot({
      path: "docs/screenshots/production-failure.png",
    });
  }
  process.exitCode = 1;
} finally {
  await browser.close();
  await new Promise((resolve) => server.httpServer.close(resolve));
}
