import { chromium, expect } from "@playwright/test";
import { preview } from "vite";
import fs from "node:fs";
const server = await preview({
  root: "apps/frontend",
  preview: { host: "127.0.0.1", port: 4174, strictPort: true },
});
let browser;
const results = [];
const profileCpu = process.argv.includes("--cpu-profile");
try {
  browser = await chromium.launch({ channel: "chrome", headless: true });
  for (const profile of [
    {
      name: "desktop-high",
      viewport: { width: 1366, height: 768 },
      quality: "high",
      mobile: false,
      cpu: 1,
      dpr: 1,
    },
    {
      name: "mobile-low-cpu4",
      viewport: { width: 844, height: 390 },
      quality: "low",
      mobile: true,
      cpu: 4,
      dpr: 2,
    },
  ]) {
    const context = await browser.newContext({
      viewport: profile.viewport,
      isMobile: profile.mobile,
      hasTouch: profile.mobile,
      deviceScaleFactor: profile.dpr,
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    const cdp = await context.newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: profile.cpu });
    await page.goto("http://127.0.0.1:4174/");
    await page.getByRole("button", { name: "Pengaturan", exact: true }).click();
    await page.getByLabel("Kualitas grafis").selectOption(profile.quality);
    await page.getByRole("button", { name: "Kembali", exact: true }).click();
    const start = Date.now();
    await page.getByRole("button", { name: "Mulai perjalanan" }).click();
    await page.getByRole("button", { name: "Masuki Kampung" }).click();
    await page.locator(".hud").waitFor();
    const createToHudMs = Date.now() - start;
    if (profileCpu) {
      await cdp.send("Profiler.enable");
      await cdp.send("Profiler.start");
    }
    // Sample active rendering and scripted camera movement, not only an idle menu.
    const frames = page.evaluate(
      () =>
        new Promise((resolve) => {
          const values = [];
          let last;
          const tick = (now) => {
            if (last !== undefined) values.push(now - last);
            last = now;
            if (values.length < 360) requestAnimationFrame(tick);
            else resolve(values);
          };
          requestAnimationFrame(tick);
        }),
    );
    await page.mouse.move(
      profile.viewport.width * 0.6,
      profile.viewport.height * 0.6,
    );
    await page.mouse.down();
    await page.mouse.move(
      profile.viewport.width * 0.8,
      profile.viewport.height * 0.6,
      { steps: 30 },
    );
    await page.mouse.up();
    const samples = await frames;
    let cpuHotspots;
    if (profileCpu) {
      const { profile: cpu } = await cdp.send("Profiler.stop");
      const nodes = new Map(cpu.nodes.map((n) => [n.id, n.callFrame]));
      const totals = new Map();
      cpu.samples?.forEach((id, i) => {
        const frame = nodes.get(id);
        const name = `${frame.functionName || "anonymous"}:${frame.lineNumber}:${frame.columnNumber}`;
        totals.set(name, (totals.get(name) ?? 0) + (cpu.timeDeltas?.[i] ?? 0));
      });
      cpuHotspots = [...totals]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 25)
        .map(([name, us]) => ({ name, ms: Math.round(us / 1000) }));
    }
    samples.sort((a, b) => a - b);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    );
    await page.screenshot({
      path: `docs/screenshots/review-${profile.name}.png`,
      animations: "disabled",
    });
    await page.getByRole("button", { name: "Jeda", exact: true }).click();
    await page
      .getByRole("button", { name: "Simpan progres", exact: true })
      .click();
    await expect(page.locator(".toast")).toContainText("tersimpan");
    await page.reload();
    await page.getByRole("button", { name: "Lanjutkan", exact: true }).click();
    await page.locator(".hud").waitFor();
    results.push({
      ...profile,
      createToHudMs,
      sampleFrames: samples.length,
      medianFrameMs: samples[Math.floor(samples.length * 0.5)],
      p95FrameMs: samples[Math.floor(samples.length * 0.95)],
      framesOver33ms: samples.filter((x) => x > 33.34).length,
      horizontalOverflow: overflow,
      saveReload: true,
      errors,
      ...(profileCpu ? { cpuHotspots } : {}),
    });
    await context.close();
  }
  const report = {
    date: new Date().toISOString(),
    cpuProfiling: profileCpu,
    browser: browser.version(),
    method:
      "Windows headless Chrome, local unthrottled network; 360 requestAnimationFrame intervals per profile. Mobile uses viewport/touch/DPR/CPU emulation on desktop hardware, NOT a physical handset or GPU benchmark. No long-session/thermal claim.",
    profiles: results,
  };
  fs.writeFileSync(
    profileCpu ? "docs/cpu-profile.json" : "docs/quality-review.json",
    JSON.stringify(report, null, 2) + "\n",
  );
  console.log(JSON.stringify(report, null, 2));
  if (results.some((r) => r.errors.length || r.horizontalOverflow))
    process.exitCode = 1;
} finally {
  await browser?.close();
  await new Promise((resolve) => server.httpServer.close(resolve));
}
