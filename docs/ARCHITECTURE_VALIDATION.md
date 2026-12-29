# Architecture Validation Report — 27 December 2026

> Follow-up cloud checkpoint: owner confirms bank migration applied; live public Auth and anonymous-denial checks pass. Authenticated isolation/Storage/two-device verification remains pending. See [Cloud Validation Checkpoint](CLOUD_VALIDATION_CHECKPOINT.md) for the read-only SQL and next actions. Earlier deployment-unknown statements below describe the prior review.

> Historical checkpoint. Current status/test counts and remaining gates are maintained in [Development Progress Report](DEVELOPMENT_PROGRESS_REPORT.md) and [QA](QA.md). Earlier unconfigured/provider-pending statements refer to their original date.

## Supabase activation update

User reports manual migration applied; screenshot shows game_saves, save_versions and save_operations. Real app env files now contain user-provided project URL/publishable key (values not recorded here). Read-only live checks: Auth settings HTTP 200, email enabled, signup enabled, email confirmation required; anonymous reads of all three tables return HTTP 401 / PostgreSQL 42501. This confirms connectivity and anonymous read denial, not authenticated owner isolation or full schema correctness. Authenticated save/RPC, two-account conflicts and private Storage remain pending. No cloud data was changed by these checks. Earlier unconfigured/migration-pending statements below describe the prior validation checkpoint.


Status: **local architecture validation passed; live Supabase activation pending**. Existing Phase 0–1 game remains playable. No Phase 2 implementation, deployment or cloud migration was performed.

## Audit plan and acceptance

1. Inspect all workspace manifests, scripts, import boundaries, generated outputs and frozen lockfile.
2. Inspect local/cloud save lifecycle, atomicity, retry/conflict handling, auth identity changes and offline independence; add regression tests for concrete findings.
3. Inspect environment loading, secret exposure risks, RLS/Storage policies and backend authorization. Scan source/config/output without printing potential credential values.
4. Fix discovered issues; run lint, complete TypeScript checks, unit/integration tests, SQL/RLS tests, production build, desktop/mobile E2E, offline production and backend smoke. Exercise workspace dev/watch scripts.
5. Reconcile master prompt, AGENTS, README, architecture, roadmap and Supabase setup. Report completed/pending checks, evidence and remaining constraints.

## Findings fixed

- Root `pnpm typecheck` omitted root E2E/config checks and package test sources.
- Shared workspace packages had no watch tasks; Nest dev watched emitted JS without recompiling changed source.
- Cloud requests verified user before sending, but did not pin the verified bearer token to the subsequent data request. Session changes during async work need explicit isolation.
- A stopped synchronizer could reach a local replacement after awaiting metadata. IndexedDB writes need an active-session check at transaction execution.
- Missing Web Locks support was swallowed, leaving an unhelpful sync status.
- A cloud slot that disappeared could produce a conflict with no available resolution path.
- Cloud conflict choices did not first persist the newest in-memory game state for recovery.
- `.pnpm-store` was not ignored; generated/cache paths and stale historical documentation require consistent handling.

All findings above were addressed: complete typecheck configs; interruptible Turbo watch tasks; pinned verified Authorization headers; session/ownership checks inside IndexedDB transactions; explicit lock-support error; local recovery for missing slots; saving current progress before both conflict choices; and cache exclusions. Additional fixes validate persisted sync metadata, preserve valid backups when replacing corrupt current data, and resolve Vite env files relative to apps/frontend instead of launcher working directory.

## Completed items

| Requirement | Evidence / outcome |
| --- | --- |
| Monorepo | Five workspaces: React/TypeScript/Vite/Babylon frontend, optional Nest backend, shared schemas, UI-independent game-core and Supabase database adapter. Versioned SQL/docs retained. |
| Dependencies/scripts | workspace:* boundaries validated; frozen install passes. Shared-source probe triggered dependency rebuilds and Nest restart (PID 10864 to 32548); probe removed afterward. |
| Database | Supabase Cloud PostgreSQL is the remote provider. Auth, RLS, private Storage and CAS save RPC prepared. No local DB server/Docker required; PGlite is in-memory test-only. |
| Local save | IndexedDB zero-to-empire v1 / slots / current / backup preserved. Autosave, manual save, import/export and corrupt-save recovery covered. |
| Backend independence | Browser suite starts frontend alone; cloud-disabled test observes no external requests. Production reload/Continue pass offline after initial caching. |
| Environment/security | Empty app env templates, no real env files. Browser accepts only project URL/publishable key. Verified identity pinned to each data request; Nest rejects unauthenticated access. |
| Credentials/imports | Pattern scan: no findings in 175 source/config/output files; 83 imports checked. Not an exhaustive secret guarantee; Git history unavailable. |
| Regression | Courier, food, rent/sleep, movement/collision/cameras, pause, touch, localization and saves retain tested behavior. Desktop balance Rp397,000 survives reload. |
| Documentation | Master Prompt, AGENTS, README, Architecture, GDD, Roadmap and QA aligned with current decisions and pending cloud activation. |

## Test results

| Command / check | Final result |
| --- | --- |
| pnpm install --frozen-lockfile --offline | Pass; unchanged lockfile, cached installation |
| pnpm lint | Pass |
| pnpm typecheck | Pass; five packages plus root configs/E2E and package tests |
| pnpm test | 37 passed: gameplay 8, sync 9, IndexedDB 6, cloud lifecycle 2, config 2, request identity 3, SQL/RLS 4, backend auth 3 |
| pnpm build | Five workspaces pass |
| pnpm test:e2e | Four passed, 54.3 seconds: desktop, touch, persistence, cloud-disabled |
| pnpm test:backend | Health 200; no token 401; unconfigured Auth 503; unimplemented payments 404 |
| pnpm test:production | New game/save, offline reload/Continue and 3D traversal pass; no page/console errors |
| pnpm validate:architecture | No issues; evidence in architecture-checks.json |
| pnpm audit --audit-level low | No known vulnerabilities reported |
| pnpm dev:all + shared-source change | Frontend/Nest start; dependency rebuild and dependent restart observed |

Production: Chrome 159.0.8154.113, Windows headless 1366×768, no throttling. Boot through menus to HUD 1,694 ms; 179 rAF intervals, median 16.7 ms, p95 16.8 ms. Short local observation, not sustained GPU/phone benchmark. See production-smoke.json and screenshots/.

Execution temporarily stopped when automatic approval review reached its usage limit. After the user's continuation request, build/audit/browser execution resumed and all checks above completed. No unresolved execution block remains.

## Pending items and known issues

- Real Supabase Auth, email confirmation, session expiry, deployed RLS/Storage, network retries and cross-device interoperability remain unverified. No cloud migration applied. Fixtures do not substitute for staging.
- Node 22.12 passed checks but is below declared >=22.13. Upgrade runtime. Build emits nonfatal Zod annotation and large engine chunk warnings; main JS 1,680.92 kB / 435.62 kB gzip.
- Physical phones, Safari/Firefox, 30-minute soak and deployment remain untested. Visuals remain development art.
- Use one active gameplay tab: Web Locks serializes sync but does not reconcile independent in-memory games.
- History/Storage retention, quotas, account deletion and history UI remain future hardening. Editable offline saves cannot grant premium entitlement or anti-cheat guarantees. If an administrator deletes a current slot but retains colliding history, operator recovery is required; clients cannot delete slots.
- No Git repository/history available; historical credential exposure and commit-level comparisons cannot be certified. Source backup remains preserved.

## Required configuration and recommended next actions

1. Select/create a Supabase Cloud **staging** project. Obtain Project URL and publishable key, never a service-role key or DB password for the browser.
2. Copy apps/frontend/.env.example to apps/frontend/.env; fill VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY. Optional backend env uses SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY. Restart dev/build; never commit env files.
3. Review supabase/migrations/202612260001_hybrid_saves.sql before applying to staging. Back up existing data; inspect existing policies. Verify save-recovery bucket private, JSON-only, 2 MB, with no permissive pre-existing policies. No destructive reset required.
4. Configure email/password Auth, Site URL and redirect URLs. Create two controlled accounts and run two-browser ownership/retry/conflict/recovery/Storage checks in [SUPABASE_SETUP.md](SUPABASE_SETUP.md). Compare types with deployed schema.
5. Upgrade Node and perform device QA before broader release. Phase 2 still requires explicit approval.

Run: pnpm install --frozen-lockfile, then pnpm dev, open http://127.0.0.1:5173. Optional backend: pnpm dev:backend or pnpm dev:all.
