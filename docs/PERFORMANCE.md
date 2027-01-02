# Phase 4 final sample - 2 January 2027

Production offline reload/Continue passes (boot 3,591 ms; median/p95 frame interval 16.7/17.0 ms; no console errors). Final short performance sample: desktop High boot 1,380 ms, median/p95 16.7/17.0 ms, 0/360 intervals above 33.34 ms; mobile Low CPU4x boot 7,040 ms, median/p95 33.4/50.1 ms, 229/360 slow intervals. Both profiles save/reload successfully without runtime errors or horizontal overflow. Mobile is desktop CPU/touch emulation, not a physical handset. This fresh-game camera sample does not benchmark active harbour driving or long-session thermal behaviour. Stable mobile 30 FPS remains unverified. Main JS is 2,061.07 kB / 551.27 kB gzip.

The prior checkpoint reported 158/360 slow mobile intervals; the current sample has 229/360. These short sequential samples are not controlled A/B evidence, but mobile frame pacing remains a priority for Phase 5. Raw measurements: quality-review.json and production-smoke.json. See [Phase 4 report](PHASE4_DEVELOPMENT_REPORT.md). Historical measurements follow.

# Phase 3 final sample - 1 January 2027

Final build: desktop High median/p95 rAF 16.7/17.1 ms, boot 1,638 ms, 0/360 intervals above 33.34 ms. Mobile Low CPU4x median/p95 33.3/50.1 ms, boot 7,251 ms, 158/360 slow intervals. Fresh-game camera movement, headless Chrome on desktop hardware; not physical-phone, thermal or active-business-only measurements. Both profiles save/reload without errors or overflow. The mobile median is worse than the prior checkpoint sample; these are not controlled A/B results. Stable 30 FPS remains unverified. Business props now update enabled state only on business revision changes.

Final production offline reload/Continue passes: boot 3,040 ms, median/p95 16.7/17.0 ms, no console errors. Main JS 2,035.63 kB / 542.47 kB gzip. See [Phase 3 report](PHASE3_DEVELOPMENT_REPORT.md), quality-review.json and production-smoke.json. Earlier measurements below are historical.

# Latest mobile optimization - 31 December 2026

CPU4x/Low observation: median rAF improved from 50.0 ms to 16.7 ms after spatial static batching and lighter diffuse materials; p95 remains 50.1 ms, 101/360 intervals exceed 33.34 ms. **Stable 30 FPS is not yet established.** These are sequential short desktop-emulation observations, not controlled A/B or handset benchmarks. Medium/High retain original PBR. Both profiles passed save/reload with no errors/overflow. Final-source desktop production offline smoke passes: boot-to-HUD 4,168 ms, median 16.7/p95 16.8 ms, no console errors. Raw evidence and full methodology: [mobile report](MOBILE_OPTIMIZATION_REPORT.md). Historical measurements below are superseded only by the explicitly identified new samples.

# Phase 2 final measurement - 31 December 2026


Final verification: **80 unit/integration tests and 18/18 browser scenarios pass (4.0 minutes)**. Lint, typecheck, all five workspace builds, architecture audit (156 imports/273 scanned files, no findings) and optional backend smoke pass. Frontend: 760 modules, main JS 2,014.60 KB / 535.17 KB gzip. Offline reload/Continue passes; production boot-to-HUD 3266 ms, no console errors.

| Measured profile | Create to HUD | Median rAF | p95 rAF | Intervals >33.34 ms |
| --- | --- | --- | --- | --- |
| desktop-high | 1740 ms | 16.7 ms | 17.1 ms | 0/360 |
| mobile-low-cpu4 | 7745 ms | 50.0 ms | 83.5 ms | 281/360 |

Both quality profiles passed save/reload with no page/console errors or horizontal overflow. These are short headless Chrome samples on desktop hardware, not handset or thermal benchmarks. Mobile CPU4x median 50 ms (~20 FPS) does **not** meet stable 30 FPS; optimization remains a documented quality/release gate. Raw artifacts: quality-review.json and production-smoke.json (UTC timestamps are 30 December; local Asia/Jakarta date is 31 December).

Screenshots: [dialogue](screenshots/phase2-dialogue.png), [desktop gameplay](screenshots/review-desktop-high.png), [mobile emulation](screenshots/review-mobile-low-cpu4.png). Dialogue capture visually inspected; no final premium art claim. Node 22.12 remains below declared >=22.13; large-chunk and Zod annotation warnings remain nonfatal.

Earlier samples below are historical and are not controlled A/B comparisons. No claim of a mobile performance improvement is made.

# Performance review - 29 December 2026

## Skills checkpoint - 30 December 2026

No rendering/mesh changes. Production smoke on Windows headless Chrome 159: offline reload/Continue pass, boot-to-HUD 2,423 ms, 179 rAF intervals median 16.7 ms / p95 16.8 ms, no console errors. Main JS 2,007.74 KB / 532.24 KB gzip, 758 modules. New desktop/touch skill-profile regression found no horizontal overflow; long content uses the scrolling modal. This is a short smoke sample, not a sustained benchmark. Mobile CPU4x measurements below remain from the prior district build; physical-phone/thermal validation remains outstanding.

## Latest living-district measurements - 29 December 2026

Production build after frozen static matrices and distance-culling outer venues. Windows headless Chrome 159.0.8154.113; local network, no competing browser suite. These are short observations, not controlled statistical or physical-phone benchmarks.

| Profile | Create-to-HUD | Median rAF | p95 | Intervals >33.34ms |
| --- | --- | --- | --- | --- |
| Desktop High 1366x768 DPR1 | 1,351 ms | 16.7 ms | 17.0 ms | 0/360 |
| Mobile Low 844x390 DPR2 CPU4x emulation | 8,372 ms | 33.5 ms | 66.8 ms | 298/360 |

Both profiles: manual save/reload pass, no horizontal overflow, no captured page/console errors. Before optimization the mobile sample was median50.1/p9583.5 ms; raw data retained in quality-before-distance-culling.json. Latest data: quality-review.json. The observed median improved, but the 30FPS frame budget is still exceeded and p95 indicates noticeable stutter. No guarantee of steady 30FPS, physical-handset GPU/thermal/battery results or long-session stability.

Production offline reload/Continue passes, boot-to-HUD 3,106 ms, no console errors; raw production-smoke.json. This boot metric includes page navigation/menu clicks; quality-profile create-to-HUD excludes initial page/settings load. Main JS 2,004.13 KB / 530.92 KB gzip plus shader chunks, 756 modules. Static venue visuals cull beyond 18 units Low / 28 Medium; High retains the block. Physics and map definitions remain active. New route E2E verifies all nine destinations on Low and transit/reload. Visible NPCs capped at 6/10/14 with fourteen allocated models. Earlier measurements below are historical.


## Phase 2 careers

No new world meshes or textures. New schema/domain/UI increased main JS to approximately 1.99 MB / 526 KB gzip. Production smoke is rerun, but previous mobile CPU4x numbers below belong to the review build, not a new sustained benchmark. Four original pedestrians and six venues remain; world-density increases require profiling.

Measured on Windows, installed headless Chrome 159.0.8154.113, local production build, unthrottled network. Raw results: [quality-review.json](quality-review.json) and [production-smoke.json](production-smoke.json). Reproduce after pnpm build with pnpm test:production and node scripts/quality-review.mjs; run sequentially without competing browser/build tasks.

| Profile                                             | Create to playable HUD | Median rAF interval | p95     | Intervals >33.34 ms |
| --------------------------------------------------- | ---------------------- | ------------------- | ------- | ------------------- |
| Desktop High, 1366x768, DPR1, CPU1x                 | 1,767 ms               | 16.7 ms             | 16.8 ms | 0/360               |
| Mobile Low emulation, 844x390, DPR2, CPU4x slowdown | 7,345 ms               | 33.3 ms             | 50.1 ms | 166/360             |

Both profiles passed manual save/reload, reported no horizontal overflow and no captured console/page errors. Samples include camera movement and ongoing rendering, not only a menu. Create-to-HUD starts after initial page/settings loading; it is not a cold network boot metric. Separate production smoke boot-to-HUD including navigation/menu clicks: 2,943 ms; 179 intervals, median16.7/p9516.8 ms; offline reload/Continue passed.

These short rAF observations approximate scheduling cadence, not GPU frame-time profiling or guaranteed FPS. CPU throttling on desktop does not model a handset GPU, memory, thermal constraints or battery. Mobile p95 exceeds a 33.3ms frame budget even in Low: physical-device performance is unproven. No sustained 30-minute, throttled-network, Safari/Firefox or physical-phone benchmark was performed.

Main JS: 1,975.97 KB / 521.10 KB gzip, plus shader chunks; 749 transformed modules. Build warns about chunk size and Zod annotations. Low/Medium/High hardware scaling is 1.8/1.25/1.0; Low shadows disabled, Medium512px/High1024px shadow maps. PBR uses small procedural textures, not downloaded photographic material sets. UI about6Hz, simulation10Hz, clamped render movement deltas and four simple pedestrians. No claimed full LOD/streaming system.

Screenshots reviewed: [desktop High](screenshots/review-desktop-high.png), [mobile Low](screenshots/review-mobile-low-cpu4.png). HUD/touch controls fit the tested landscape viewport. Low rendering visibly reduces scene sharpness; box buildings, capsule characters and simple environment remain development assets. NPC/camera proximity can produce awkward foreground framing; production animation/camera polish remains outstanding.

Before increasing NPC/district density: select a real target handset, measure CPU/GPU/draw calls/memory and load time, run a 30-minute route/interaction/save soak, then optimize the measured bottlenecks. Eventual desktop60/mobile30FPS and <=15s boot are targets under an agreed device/network profile, not guarantees met by this sample.
