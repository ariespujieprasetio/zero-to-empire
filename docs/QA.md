# QA - Development review, 29 December 2026

Current evidence supersedes [historical QA](QA_HISTORY.md). Scope and limitations: [Development Progress Report](DEVELOPMENT_PROGRESS_REPORT.md).

| Check                      | Result                                                                                                             |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| pnpm lint                  | Pass, final source/test scripts                                                                                    |
| pnpm typecheck             | Pass, workspace tests and root browser/config types included                                                       |
| pnpm test                  | 49 passed: game-core 21, frontend 15, database 10, backend 3; shared contracts exercised through imports           |
| pnpm build                 | All five workspaces pass; frontend 749 modules, main 1,975.97 KB / 521.10 KB gzip plus shader chunks               |
| pnpm test:e2e              | Final full run: 7 passed, 1.7 minutes, installed headless Chrome                                                   |
| pnpm test:backend          | Pass: health 200, no bearer 401, missing auth config 503, absent payment route 404                                 |
| pnpm validate:architecture | Pass: five workspaces, 111 imports, 230 files scanned, no findings; pattern scan is not an exhaustive secret audit |

Browser scenarios cover cloud-disabled local gameplay without backend/external requests; pause/input blocking, export/import/corruption/backup reload; park rest/sprint; account/guest/bank/map/schedule/recovery; real desktop courier/food/rent/cameras/collision/save reload; touch viewport interaction/settings; configured-cloud UI loading through intercepted SDK transport without uploads.

The first browser run passed 6/7 and failed because status matched both a busy message and prior toast. A second run passed 6/7 but a timed key hold missed the depot. Both test defects were corrected: result-toast selectors and keyboard navigation using rendered minimap coordinates. The final complete run passed 7/7. Fatigue walking acceleration was corrected in game-core and its regression assertion passed. No application edits occurred during browser runs.

Initial sandbox attempts blocked worker/browser/esbuild child processes with EPERM. Reviewed execution outside that sandbox completed; these are environment failures, not ignored application errors. Node 22.12.0 remains below declared >=22.13.0. Large chunk and Zod annotation warnings remain nonfatal.

Cloud SQL ownership/idempotency/conflict/bank/Storage policy tests use in-memory PGlite; cloud browser flow uses SDK transport fixtures. Real Supabase configuration exists and the user reports initial migration/login/save success, but authenticated multi-account/device/Storage and bank migration deployment are not independently verified. No cloud schema/data changed.

Physical phones, Safari/Firefox, long-session/thermal/load testing remain unverified. Short production measurements and screenshots are maintained in PERFORMANCE.md and the accompanying JSON artifacts; do not infer universal FPS or release readiness.

## Final production verification

- pnpm test:production: passed, offline reload/Continue true, no captured console errors. Boot to HUD 2,943 ms.
- node scripts/quality-review.mjs: both desktop High and mobile Low/CPU4x profiles passed save/reload and layout/error checks. 360 rAF intervals each; median/p95 16.7/16.8 ms desktop, 33.3/50.1 ms mobile emulation. See PERFORMANCE.md for limits and screenshots.
- git diff --check: passed. No live-cloud mutation, phase expansion or publishing.
