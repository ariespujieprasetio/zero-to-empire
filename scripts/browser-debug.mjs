import { chromium } from "@playwright/test";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage();
page.on("console", (msg) => console.log("console", msg.type(), msg.text()));
page.on("pageerror", (e) => console.log("error", e.message));
page.on("requestfailed", (r) => console.log("failed", r.url(), r.failure()));
page.on("response", (r) => console.log(r.status(), r.url()));
try {
  await page.goto("http://127.0.0.1:5173", {
    waitUntil: "domcontentloaded",
    timeout: 15000,
  });
  console.log((await page.locator("body").innerText()).slice(0, 2000));
  await page.screenshot({ path: "docs/screenshots/debug.png" });
} catch (e) {
  console.log(e.message);
}
await browser.close();
