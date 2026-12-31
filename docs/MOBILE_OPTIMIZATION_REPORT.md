# Mobile rendering optimization — 31 December 2026

Scope: optimize the existing Phase 2 game before Phase 3. No gameplay/save/schema/database changes or deployment.

## Changes

- CPU sampling identified mesh evaluation, render submission, material binding and WebGL draw/uniform work among the main hot spots. Raw sampled function times: `cpu-profile.json`. Profiling adds overhead; that run is not used as the uninstrumented final benchmark.
- `staticBatch.ts` merges compatible opaque static scenery by material and 16-unit spatial cell. Colliders, metadata-bearing interactions, parented/animated objects, rain and lamp glow remain separate. Annex groups are batched independently so distance visibility still works. Merging preserves geometry/UVs/materials; source GPU meshes are replaced by equivalent batches, not removed gameplay assets.
- Freeze world matrices only for stationary root meshes. Animated NPC/player transforms and rain remain dynamic.
- Disable automatic scene picking for pointer events because movement/camera use custom DOM input and gameplay uses explicit collision/interaction rays.
- Low uses cached diffuse materials with the original authored colors/textures and simpler lighting. Medium/High restore the original PBR materials. Repeated changes reuse material instances, and the scene owns disposal. Low is intentionally a reduced-shading preset.
- `quality-review.mjs --cpu-profile` optionally records CPU hot spots to a separate artifact; default measurement stays uninstrumented.
- Isolate Vite optimizer caches for the app, local E2E and cloud-fixture E2E servers. The first browser run logged Windows EPERM while two servers renamed the same cache; that run was stopped and the full suite restarted after isolation. `ZTE_TEST_CACHE_SCOPE` is a server-side test setting, not a browser credential/configuration field.
- Fix repeated save confirmations: identical notice text now gets a fresh display timer instead of inheriting an almost-expired earlier notice. This was a notification-lifetime bug, not evidence of lost IndexedDB data. A browser regression saves again near the previous timeout and checks the new confirmation remains visible.

## Observations

Same scripted camera/save/reload scenario; Windows headless Chrome 159, local network, 360 rAF intervals. Mobile profile: 844×390, DPR2, Low, CPU4x. These are sequential short observations, not a randomized controlled A/B test or physical-phone/GPU/thermal benchmark.

| Mobile stage | Median rAF | p95 rAF | Intervals >33.34 ms | Create-to-HUD |
| --- | --- | --- | --- | --- |
| Previous Phase 2 build | 50.0 ms | 83.5 ms | 281/360 | 7,745 ms |
| Static batching | 33.4 ms | 50.1 ms | 228/360 | 7,951 ms |
| Batching + Low diffuse materials | 16.7 ms | 50.1 ms | 101/360 | 6,053 ms |

Final desktop High: median 16.7 ms, p95 16.8 ms, 0/360 intervals above 33.34 ms, create-to-HUD 2,278 ms. Both profiles passed save/reload, no horizontal overflow and no captured errors. Low screenshot visually inspected; rendering uses the existing reduced resolution and development art.

**The stable 30 FPS target is not fully met:** the median improved, but p95 still exceeds 33.3 ms and stutters remain. Physical-handset and long-session/thermal validation are still required. Frame observations measure browser rAF scheduling, not isolated GPU timing.

Raw evidence: `quality-before-mobile-optimization.json`, `quality-after-batching.json`, `quality-review.json`; [Low screenshot](screenshots/review-mobile-low-cpu4.png), [High screenshot](screenshots/review-desktop-high.png).

## Verification

82 unit/integration tests pass (51 core, 17 frontend, 11 database, 3 backend), including world-space batch bounds/vertex/material preservation, collider/interaction/animation exclusions and repeated quality restoration without material growth. Lint/typecheck and all five builds pass. Initial new-test typecheck incorrectly used a nonexistent material `isDisposed` property; fixed to assert the original remains in scene ownership. Frontend main bundle: 2,016.25 KB / 535.65 KB gzip, 762 modules. Existing Node engine, large-chunk and Zod annotation warnings remain.

Final full browser regression: **19/19 passed in 4.0 minutes**, including touch/desktop jobs, all district routes on Low, repeated quality changes, fresh save-notice lifetime, recovery and mocked cloud flow. Final lint/typecheck/build and `pnpm test` pass (82 tests; unchanged tasks reused from Turbo cache). Production offline reload/Continue passes with no console errors: boot-to-HUD 4,168 ms, median rAF 16.7 ms / p95 16.8 ms over 179 samples. Backend smoke passes. Architecture audit: 178 imports / 282 scanned files, no findings; pattern scanning is not an exhaustive security audit. No real cloud sessions are used by browser tests.

The mobile table records the renderer measurement after Low material conversion. The final-source production smoke also includes the subsequently corrected notification timer. These measurements were made at different times; do not infer a controlled loading-time speedup.

Intermediate browser run: 17/19 passed; exposed the notice timer issue and a new test that tried clicking the camera before leaving the pause menu. The test now follows Settings > Back > Return to town. Focused verification after both corrections: 3/3 pass. No retry or forced click masks either failure.

## Next actions

Try `pnpm dev` with Settings > Graphics quality > Low; switch back to Medium/High to restore PBR. Validate on a real phone, then profile the remaining slow frames under sustained movement and device heat. Keep Phase 3 and Vercel deployment deferred until the next scope decision. No Supabase migration or credential change is needed.
