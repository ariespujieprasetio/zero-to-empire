# Performance plan

Expanded Phase 1: PBR procedural textures and 512px Medium / 1024px High shadow map; Low disables shadows. Four simple scheduled pedestrians. Main JS 1,973.39 kB / 520.32 kB gzip plus shader chunks. No external texture downloads. See current production-smoke.json for latest measurements; prior figures below are historical.


Initial budgets: small single district; no textures/audio downloads, limited material palette reused by color, simple geometry and no real-time shadow map or post-processing. Low/medium/high adjust internal rendering resolution (1.8 / 1.25 / 1 hardware scaling). Frustum culling is Babylon native. UI updates about 6 Hz; simulation ticks at 10 Hz. Physics and camera use clamped deltas. Renderer and listeners disposed together.

Target eventual 30 FPS on actual chosen handset and 60 FPS on capable desktop, boot <=15 seconds under agreed network profile. These are targets, not universal guarantees. Headless Chrome timing is not a physical handset benchmark. GLB compression, atlases, instancing, dynamic resolution and streaming require profiling before expanding districts.

Verification measurements and screenshots are reported in QA. No 30-minute soak, physical mobile thermal/battery test, Safari or Firefox coverage claimed at this checkpoint.

Historical build artifact: initial root-barrel import main JS 6,128.61 KB / 1,372.29 KB gzip; direct-import baseline 1,432.58 KB / 370.51 KB gzip. Current monorepo with optional Supabase adapter: main JS 1,680.92 KB / 435.62 KB gzip; CSS 6.36 KB / 2.09 KB gzip, shader/loader chunks emitted separately. SDK/cloud-panel code splitting is a future optimization; no claim that cloud integration is free of bundle cost.

Production smoke on 27 December 2026: local Windows headless Chrome 159, 1366×768, no network throttling, boot-to-HUD including automated menu clicks 1,694 ms. 179 rAF intervals: median 16.7 ms, p95 16.8 ms. This is a short local observation, not a sustained GPU/handset benchmark. Offline reload and Continue passed after initial online service-worker caching; console errors empty. Raw evidence in production-smoke.json. Cache contains static same-origin assets only; sync interval 60 seconds plus coalesced save events, never render-frame uploads.
