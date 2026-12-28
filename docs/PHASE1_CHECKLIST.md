# Phase 1 extension checkpoint

> Historical checkpoint. Current status/test counts and remaining gates are maintained in [Development Progress Report](DEVELOPMENT_PROGRESS_REPORT.md) and [QA](QA.md). Earlier unconfigured/provider-pending statements refer to their original date.

User attachment authorizes completing the expanded Phase 1 slice, not Phase 2.

- [x] Audit existing monorepo, game loop and persistence. Preserve source and v1 saves.
- [x] Main menu account access, explicit guest flow, load/import/recovery screen, original animated presentation.
- [x] Adult appearance choices and background skills; maintain Rp500,000 initial funds.
- [x] Walk/run/sprint, needs effects and safe-position recovery.
- [x] Compact park, warung/store, scheduled pedestrians, shop hours and night lighting.
- [x] Functional NUSA OS bank transfers, job history, map, inventory, profile, schedule and settings.
- [x] Original material/detail pass with quality-scaled shadows; document development asset limits.
- [x] Regression tests, lint/typecheck/build, desktop/mobile and offline production smoke.
- [x] Update architecture/GDD/roadmap/QA and final development report.

Cloud: configured; user reports successful login and cloud save after manually applying SQL. Prior live read-only Auth check passed and anonymous table reads were denied. Authenticated cross-account RLS/Storage and two-device conflict checks are not independently verified. Do not create accounts or mutate cloud schema implicitly.

Compatibility: retain schemaVersion 1 and existing fields; optional appearance extension defaults for old saves. Bank savings derive from paired wallet transfer ledger reasons; no interest or money creation. Old clients must not edit extended saves. No new local database, payments, publishing or expanded careers.

Local checklist passed: 42 unit/integration tests, six E2E scenarios, final lint/typecheck/build/backend/offline smoke. Production art, physical-device QA and authenticated two-account cloud checks remain explicit limitations in PHASE1_DEVELOPMENT_REPORT.md.
