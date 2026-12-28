# Architecture change plan — 2026-12-26

> Historical checkpoint. Current status/test counts and remaining gates are maintained in [Development Progress Report](DEVELOPMENT_PROGRESS_REPORT.md) and [QA](QA.md). Earlier unconfigured/provider-pending statements refer to their original date.

## Audit before edits

Existing root Vite/React/Babylon app; pure domain in src/domain/game.ts; IndexedDB database `zero-to-empire` v1, store `slots`, keys `current` / `backup`. Eight domain tests and three earlier browser scenarios; final Phase 1 browser recheck outstanding. No Git repository, backend, cloud credentials or migrations found. pnpm 10.34.1 available. Preserve old save schema and localhost:5173 origin.

## Ordered migration and acceptance

1. Preserve pre-migration source/config/lockfile in a local archive; move existing app intact to apps/frontend. Keep gameplay/art and test scenarios.
2. Extract shared schema/constants and UI-independent game-core with compatibility import modules. Introduce pnpm workspace, Turbo dependency tasks and Nest service.
3. Keep IndexedDB database/store names and v1 payload. Add namespaced cloud metadata without replacing saves. Snapshot sync must never replay or merge money/items.
4. Prepare Supabase Cloud adapter, validated configuration, optional auth UI, revision compare-and-swap, idempotent operations, explicit conflict resolution and recovery snapshots. No backend dependency in render/simulation loop; no per-frame sync.
5. Add additive SQL migration for private save/revision/operation tables, RLS and owner-scoped private Storage. Review SQL locally only; do not apply to cloud.
6. Verify domain, persistence, sync concurrency/retries/account switching and backend authorization. Run lint/typecheck/build, desktop/touch regression and production smoke; report cloud integration unverified without real configuration.
7. Update AGENTS, README, master prompt, GDD, architecture, roadmap and QA. Remain at Phase 1 checkpoint; no new career/business/multiplayer/payment gameplay.

Risks: Windows pnpm symlink/process sandbox; offline device conflicts; origin-sensitive IndexedDB; environment mistakes; backend compiled package resolution. Mitigations: local archive, unchanged v1 game schema/origin, no automatic branch merge, account-specific metadata, blank .env examples, default-disabled cloud, public-key-only frontend, compiled workspace exports and tests. Migration execution is a separate review gate.

## Completed checkpoint — 27 December 2026

Source moved rather than recreated. Frozen pnpm lock validated; five workspace builds, lint/typecheck, 28 unit/integration tests, four E2E scenarios, compiled Nest smoke and production offline reload/Continue all pass. Master prompt, AGENTS, README, architecture, GDD, roadmap, setup/release/QA and license inventory updated. Live Supabase integration remains unconfigured and its migration unapplied. See QA for resolved BOM/cache bugs, evidence and limitations. Phase 2 not started.
