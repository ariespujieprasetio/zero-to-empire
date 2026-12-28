# Performance review - 29 December 2026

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
