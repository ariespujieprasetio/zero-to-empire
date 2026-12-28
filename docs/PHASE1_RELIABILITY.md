# Phase 1 reliability checkpoint — 28 December 2026

> Historical checkpoint. Current status/test counts and remaining gates are maintained in [Development Progress Report](DEVELOPMENT_PROGRESS_REPORT.md) and [QA](QA.md). Earlier unconfigured/provider-pending statements refer to their original date.

Audit: Phase 0 foundation and Phase 1 core gameplay exist. The continuous-development request authorizes progression once earlier gates pass. This checkpoint closes remaining Phase 1 save/load defects before Phase 2; it does not expand careers or publish the game.

Findings and acceptance:
- Backup recovery must repair current IndexedDB immediately and preserve displaced progress, without relying on a later autosave.
- Main-menu authenticated players must load existing cloud progress without creating/uploading a new local character.
- Async load/conflict operations must prevent gameplay, menu switching and old-state autosave while replacing progress.
- Failed/empty/stale-session cloud load must leave local current/meta intact; remote load is read-only and must not silently enable upload.
- Add real browser coverage of the configured cloud UI using intercepted SDK transport fixtures (never real player accounts), including offline/empty/error behavior.
- Re-run gameplay, unit/SQL, lint/typecheck/build, browser and production offline checks. Reconcile stale docs about cloud configuration.

Live status: user reports Auth and cloud save working after base migration. Bank integrity migration application and authenticated cross-account RLS remain unverified. No cloud schema mutation in this checkpoint.

## Implemented and verified

- Atomic backup promotion repairs current before continuing and retains displaced progress; immediate reload is covered in browser regression.
- Main-menu Login/Register now offers **Load cloud progress** after sign-in. Verified remote read, validated state/revision and atomic IndexedDB install; no placeholder game and no remote write. Empty/error/session-changed/lock-busy paths preserve local data.
- Local current and sync metadata are archived under load-recovery/load-recovery-meta; a valid previous current is also available through existing backup recovery. These are local keys, not new schema tables.
- UI guards prevent Escape/Tab/menu changes and old-state autosaves during replacement. Import failures release the guard in finally.
- Playable HUD waits for Babylon scene readiness, avoiding lost initial movement during shader compilation.
- README/cloud-status contradictions reconciled; architecture, GDD, decisions, roadmap and QA updated. Git exists now; both real env files are ignored. No commit/push performed.

## Test evidence

| Check | Result |
| --- | --- |
| pnpm test | 49 passed; seven new persistence/cloud-load cases. Unchanged workspace tests reused valid Turbo cache. |
| pnpm test:e2e | 7 passed, 1.3 minutes; six local desktop/touch scenarios plus configured cloud SDK fixture. |
| pnpm typecheck / pnpm lint | Pass, including root browser tests |
| pnpm build | Five workspaces pass; main JS 1,975.94 kB / 521.11 kB gzip |
| pnpm test:backend | Health 200, no token 401, unconfigured Auth 503, unimplemented payments 404 |
| pnpm test:production | Offline reload/Continue and traversal pass; no console errors. Boot 2,843 ms, median rAF 16.7 ms / p95 16.8 ms over 179 samples in headless desktop Chrome; not a handset benchmark. |
| pnpm validate:architecture | No findings; 111 imports and 226 source/config/output files checked |

Initial regression findings fixed: import busy guard not released, playable HUD appeared before shader readiness, ESM test import lacked extension. Cloud error fixture changed from retryable HTTP 503 to HTTP 400 because the real SDK retries 503; empty and successful reads are tested separately. The intercepted transport test checks zero RPC/Storage uploads, preserved backup and successful reload; it does not verify live RLS.

Screenshot: [cloud-loaded game](screenshots/cloud-load.png), using a clearly fictional test profile. [Desktop](screenshots/desktop.png) and [touch](screenshots/mobile.png) are from regression play. Production/offline smoke evidence is in production-smoke.json.

Screenshot capture disables transitions. Its targeted rerun exposed a test timing assumption: Tab was sent immediately after Continue while loading was still guarded. The test now waits for playable HUD before input, matching the intended UX.

## Limits and next checkpoint

Phase 1 core local acceptance passes after these fixes. No Phase 2 implementation in this turn. Next scope is the roadmap's living district and five careers; retain these regression gates before expanding state/content. Live two-account RLS/Storage and bank-constraint deployment still need verification using controlled accounts. No cloud mutation was attempted.

Visuals remain procedural development art, not final premium semi-photorealism. No physical handset/Safari/Firefox or sustained device benchmark. Node 22.12 remains below declared >=22.13; build has existing nonfatal Zod annotation/large-chunk warnings. One active gameplay tab remains recommended. Snapshot archives are single local recovery slots, not an unlimited history UI.

Run: pnpm dev from repository root, then http://127.0.0.1:5173. Backend is optional via pnpm dev:backend or pnpm dev:all. To recover cloud on a new device: Login/Register → sign in → Load cloud progress. Connect automatic sync separately when desired.
