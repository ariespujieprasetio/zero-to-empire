# QA — current monorepo checkpoint, 27 December 2026

## Latest: Phase 1 reliability checkpoint

See [PHASE1_RELIABILITY.md](PHASE1_RELIABILITY.md) for current acceptance results. Older 37/42-test results below are historical. Tests now include a configured cloud UI with intercepted SDK transport at port 5175, plus isolated local gameplay at 5174. No real player account or cloud schema is modified.


## Expanded Phase 1 verification

Latest results and limits are in [PHASE1_DEVELOPMENT_REPORT.md](PHASE1_DEVELOPMENT_REPORT.md). Older 37-test architecture results below predate the expanded gameplay. Browser tests run on isolated port 5174 with cloud disabled, while production uses configured public env in a fresh browser profile. No real player account is modified by automated tests.


## Supabase activation update

User reports manual migration applied; screenshot shows game_saves, save_versions and save_operations. Real app env files now contain user-provided project URL/publishable key (values not recorded here). Read-only live checks: Auth settings HTTP 200, email enabled, signup enabled, email confirmation required; anonymous reads of all three tables return HTTP 401 / PostgreSQL 42501. This confirms connectivity and anonymous read denial, not authenticated owner isolation or full schema correctness. Authenticated save/RPC, two-account conflicts and private Storage remain pending. No cloud data was changed by these checks. Earlier unconfigured/migration-pending statements below describe the prior validation checkpoint.


Latest post-architecture fixes and activation gates: [Architecture Validation Report](ARCHITECTURE_VALIDATION.md). `pnpm validate:architecture` passed: 83 imports and 175 source/config/output files checked; no findings.

## Current result — supersedes historical pending browser status below

Architecture migration completed without rewriting the game. Phase 1 desktop/touch regression and production offline smoke now pass. Supabase integration is implemented and tested using fixtures/in-memory SQL, **not verified against a live Supabase project**. No cloud migration, deployment, payment or Phase 2 gameplay was performed.

| Verification                               | Result on current implementation                                                                                             |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| `pnpm install --frozen-lockfile --offline` | Pass using original pnpm store; lockfile up to date, no downloads                                                            |
| `pnpm lint`                                | Pass                                                                                                                         |
| `pnpm typecheck`                           | Pass: all packages, package test sources, root configs and browser tests        |
| `pnpm test`                                | **37 tests passed**: 8 gameplay + 9 sync + 6 IndexedDB + 2 cloud lifecycle + 3 backend auth + 2 config + 3 identity + 4 SQL                       |
| `pnpm build`                               | All 5 workspaces built; compiled Nest + shared packages + Vite production + static offline worker                            |
| `pnpm test:e2e`                            | **4 passed**, 54.3 seconds, installed Chrome; desktop, mobile touch, persistence/recovery, unconfigured cloud                 |
| `pnpm test:backend`           | Compiled service started: health 200, no bearer 401, unconfigured Auth 503, nonexistent payment route 404; stopped afterward |
| `pnpm test:production`                     | Pass: build served, new game/save, offline reload/Continue, real 3D traversal, no console errors                             |
| `pnpm audit --audit-level low`                        | No known vulnerabilities reported                                                        |

Production observation: Chrome 159.0.8154.113 on local Windows, 1366×768 headless viewport, no throttling, 179 sampled rAF intervals. Boot to HUD including automated menu clicks: **1,694 ms**. Median frame interval **16.7 ms**, p95 **16.8 ms**. This short rAF sample is not GPU profiling, a sustained benchmark or a handset claim. Raw output: production-smoke.json. Gameplay screenshots: screenshots/desktop.png, desktop-first-person.png, mobile.png and coffee-art-pass.png. production-failure.png records the pre-fix offline failure, not current behavior.

### Architecture regression coverage

- Original v1 IndexedDB database/store and payload read without reset. New cloud metadata stored separately. Valid backup survives a corrupt current slot. Explicit restore of cloud snapshot preserves local recovery atomically.
- Stable persisted operation retry after lost response; no duplicate balance/revision. No-op snapshots not uploaded. Two-device conflict detection; local/cloud choices preserve alternate branch; outdated conflict choices are rejected. In-flight acknowledgement cannot overwrite new local progress. Signout and wrong-account metadata prevent stale session writes.
- PGlite applies the actual SQL to an in-memory fixture auth/storage schema. Tests verify same-operation idempotency, stale-revision conflict, owner-only reads, denied direct writes/anonymous RPC, ledger/inventory rejection, private Storage owner paths. These are local functional tests, not evidence of configured Supabase Auth/Storage services.
- Cloud-disabled browser test observes no external requests, no fake login control, and functioning local manual save. Desktop test retains Rp397,000 after courier/food/rent and reload. Mobile test uses actual CDP touch events at 844×390.
- Nest auth guard tests validate verified service identity rather than caller-supplied ownership; no premium authority comes from editable game saves.

### Issues found during migration and resolved

1. Supabase generic table typing rejected an interface lacking record compatibility; explicit row type alias fixed typed RPC/select builds.
2. PowerShell wrote a UTF-8 BOM into frontend package.json; Vite/PostCSS rejected it. Rewrote without BOM, then production build passed.
3. Offline reload initially served HTML but missed module/CSS cache entries due to preview's `Vary: Origin`. Static-only cache matching now ignores Vary; full offline smoke passes. API/auth data are never cached.
4. Old npm-only license inventory script updated to read the pnpm virtual store. Old npm lock retained as historical archive; active pnpm frozen lock verified.
5. Sandbox initially blocked registry/network and child-process workers; tests/build succeeded with reviewed execution outside sandbox. A sandbox frozen-install check aborted before mutation due to store context; rerun against original store passed.

### Remaining limits

No real Supabase credentials/project configured: live login, email confirmation, session expiry, actual cross-device network sync, Storage upload and deployed RLS remain staging checks in SUPABASE_SETUP.md. SQL was not applied to cloud. No full history-management UI, quota/retention automation or account deletion flow. Realtime/premium/payment/multiplayer are not implemented. Use one active gameplay tab; Web Locks serializes cloud sync but does not reconcile two independent in-memory local game sessions.

Node 22.12 is below recommended 22.13 and emits an engine warning; checks passed here, but update runtime for supported tooling. Build retains Zod annotation and large engine chunk warnings. Physical phones, Safari/Firefox, 30-minute soak and production deployment remain untested. Art and NPC limitations from the original slice remain unchanged.

## Historical Phase 0–1 report — 26 December 2026

The following preserves the earlier report; its pending browser/regression statements are now superseded by the verified results above.

## Result

Phase 0 foundation complete. Phase 1 core playable implementation and a full desktop/touch development-build suite passed. Final-source lint, typecheck and production build pass. Final browser regression and production browser smoke are **pending**, because the last request to execute the browser suite outside the sandbox was rejected by the user. Do not interpret earlier passing tests as verification of the small changes listed below.

## Executed evidence

| Command / check               | Result                                                                               |
| ----------------------------- | ------------------------------------------------------------------------------------ |
| `npm run dev`                 | Vite served real game at localhost:5173; Chrome loaded and played it                 |
| `npm run lint`                | Final source: pass, exit 0                                                           |
| `npm run typecheck`           | Final source: pass, exit 0                                                           |
| `npm test`                    | 8 domain tests passed, Vitest 4.1.12, 425 ms total runner duration                   |
| `npm run test:e2e`            | Last completed full successful suite: 3 passed, 34.3 seconds, local installed Chrome |
| `npm run build`               | Final source: pass, 550 modules, build 4.11 seconds, `dist/` produced                |
| Dependency installation audit | Updated packages: 161 audited, zero vulnerabilities reported by npm                  |
| Screenshots                   | desktop.png, desktop-first-person.png, mobile.png captured from actual gameplay      |

The 3 successful browser tests ran before the final hunger interval fix, mobile toast placement adjustment, fixture change and additional backup-restore assertion. Hunger interval fix subsequently passed the added eighth unit test. Final typecheck/build include all these changes. Backup restore UI is implemented; its new explicit E2E assertion has not run. `scripts/production-smoke.mjs` is prepared but **not executed**, and no production-smoke.json or FPS benchmark is claimed.

## Verified gameplay

- Desktop 1366×768: New Game, real keyboard movement, nearby raycast interaction, apply courier, collect parcel, pause/resume job, buy rice, eat from inventory, physically travel to depot, deliver, single wage, first/third camera, walk to kos, rent, sleep, collision obstruction, manual save, page reload and Continue.
- Money check: Rp500,000 − Rp18,000 + Rp65,000 − Rp150,000 = Rp397,000, preserved after reload. Second delivery claim button absent after payout; domain duplicate payment rejected.
- Mobile emulation 844×390, touch enabled: real CDP touch holds on joystick, movement to coffee counter, touch interaction/application, camera toggle, pause/settings, language selection, no horizontal document overflow.
- Pause test: held W does not change location; simulation clock does not advance while paused. Export JSON, import same save, invalid-version import rejected, corrupt IndexedDB current slot reported without blank screen.
- Browser tests observed no uncaught page errors in tested desktop/mobile play loops. A diagnostic browser run found favicon 404; added inline empty favicon afterward. Console-error-only audit of final production remains pending.

## Unit coverage

Exactly-once wages and repeat contracts; paused jobs; safe integers/NaN/overflow/insufficient funds; zero inventory and food benefits; rent idempotency, expiration and sleep across midnight; zero-money courier recovery; ledger and save-version corruption; fixed-step framerate invariance and background delta discard; hunger threshold interval equivalence between time skip and incremental ticks.

## Bugs found and fixed

1. FixedClock accumulated floating-point error and missed a tick at 60 Hz: epsilon threshold added, test passes.
2. Vite startup CLI forwarding treated port as root directory in this shell: E2E now invokes plain `npm run dev`.
3. Mobile test attempted hidden skip-guide button: test checks visibility before clicking.
4. Editing application during E2E caused hot reload and invalidated the run: stable-source rerun passed all 3 tests.
5. Importing Babylon root barrel generated 6.13 MB main JS: direct imports reduced final main JS to 1.43 MB / 370.51 KB gzip.
6. Sleep hunger threshold overcharged health loss: exact starving interval calculation, regression passes.
7. Mobile toast overlapped needs: moved to top center; final visual recheck pending.
8. Buffer-based file fixture lacked Node ambient types: replaced by on-disk JSON fixture; final typecheck/build pass.

## Limits / remaining verification

- No physical smartphone, Safari, Firefox, low-memory device, network throttling or 30-minute soak tested. No universal FPS/load-time promise.
- Development geometry, simple character gait, static NPCs, flat collision world; no enterable interiors, vehicle controls, business ownership, expanded careers or NPC schedules. These are later-phase scope.
- Forward key alone is remappable; complete action rebinding and full accessibility pass remain outstanding. Reduced-motion setting is stored; no camera shake/bob/UI transitions exist in either setting. Audio intentionally absent, so no fake volume control.
- No explicit save migration from earlier released schema exists because this is version 1; unknown versions fail validation. No cloud save or service-worker offline boot.
- Build warns about large engine chunk and nonfunctional annotation comments inside Zod. npm warns eslint-visitor-keys wants Node 22.13+ while this workspace runs 22.12; actual lint passed. Recommend Node 22.13+ for clean toolchain compatibility.
- Review final-source browser suite and production smoke before closing Phase 1 verification. Phase 2 remains blocked by explicit user approval.
