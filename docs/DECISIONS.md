Phase 4 implementation, 2 January 2027: optional progression schema now covers adult relationships/households, two properties with enterable interiors, five drivable vehicle types, a compact harbour district and derived milestones. Core actions remain atomic and revision-checked; existing economy and saves are preserved. See docs/PHASE4_DEVELOPMENT_REPORT.md for scope, evidence and limits. Deployment remains postponed; no Phase 5 work.

1 January 2027 camera decision: keep movement heading separate from automatic camera yaw to avoid self-steering loops. Manual Q/E or drag changes the reference; third-person follow uses shortest-arc exponential smoothing. Optional v1 cameraFollow defaults on without rewriting existing saves. First-person, pointer lock and reduced motion suspend auto-follow. Q/E/F are reserved; legacy forward assignments to those keys migrate to W. See CONTROLS_REVIEW.md.

Decision 2027-01-01: use optional business state and balanced integer journals, with wallet/equity transfer references and weighted inventory costs. Upfront prepaid rent is expensed immediately; no depreciation or accrual P&L claim. Preserve old venue careers through leased owner counters. Bound session frequency, journal length and stock; reject stale commands atomically. Keep cloud authority limited to existing save CAS/ownership, not economic anti-cheat.

Current scope, 1 January 2027: user explicitly authorizes Phase 3 business/economy. See docs/PHASE3_CHECKLIST.md and docs/PHASE3_DEVELOPMENT_REPORT.md. Earlier no-Phase-3 statements below are historical. Preserve prior gameplay and v1 saves; no Phase 4, deployment or cloud mutation. Business funds must reconcile through balanced journals and paired wallet/equity transfers.

31 December mobile follow-up: profile before optimizing. Reduce render submission through static batching while preserving collision/interaction identities and annex culling. Simplify only Low lighting and cache reversible material variants; retain original assets and Medium/High PBR. Use p95 and slow-frame counts, not median alone, for target assessment.

31 December - keep NPC simulation analytic/deterministic and route through the existing lane graph instead of introducing a navmesh dependency. Stable pool slot ownership prevents distance-order swaps from changing apparent resident identity. Use existing daily claims/bonds for dialogue and the accepted courier contract plus wage ledger ID for routine completion; no extra save flags or cloud migrations.

30 December - derive skills from existing awarded progress instead of introducing another mutable XP ledger. This credits old saves exactly once by projection and keeps failed/replayed payouts from granting skills. Preserve prior rank/routine gates; add specialization as a separate qualified wage opportunity. Offline skills are gameplay progression, never server entitlement authority.

# Decisions and audit

## Living district

Use analytic simulation-time schedules and capped pooled rendering instead of simulating 30 detailed agents every frame. Weather and schedules reconstruct from time; only player progression/social claims persist. Add exterior destinations along outer lanes to preserve existing job routes/collisions. Transit uses explicit paid/time-cost travel, not a placeholder vehicle button. Social/event rewards are daily-gated and checked at the physical venue.

## Phase 2 careers

Keep legacy courier state and optional v1 extension; do not reset saves or require a cloud migration. Tasks use persisted shift id/step and deterministic variants. Payments succeed before completion/progression mutation; duplicate ledger ids prevent replay. Task handlers bind rendered step snapshots to reject stale actions. Workplace access is validated in pure simulation by position, not only by UI. New career copy is in a dedicated ID/EN dictionary. Routine work uses explicit simulation time skip; no wall-clock/offline income.

## Review, 29 December 2026

Measure completed acceptance gates, not code volume; keep live-provider and physical-device verification separate from local vertical-slice completion. Preserve the existing architecture/save schema. Fatigue must never increase the requested pace. Browser route tests use rendered minimap feedback with real keyboard input instead of timing-only travel. Result-toast selectors distinguish completion from busy status. Quality sampling is desktop hardware emulation, not a handset claim. No cloud mutation or next phase.

## Continuous-development audit, 28 December 2026

Phase 0 exists and prior Phase 1 gameplay tests passed, but audit found nondurable backup restoration and no direct main-menu cloud load. Finish Phase 1 reliability before expanding scope. Backup promotion and cloud installation use atomic IndexedDB transactions. Preserve displaced current/meta in load-recovery/load-recovery-meta; expose valid displaced current through existing backup recovery. Remote load disconnects auto-sync, verifies session generation, uses Web Locks and performs no cloud commit. Loading does not imply permission to upload. Block input/autosave during replacement and delay playable HUD until Babylon scene readiness. Use isolated SDK transport fixtures for browser coverage; do not claim fixture results as live RLS verification.


## Approved architecture amendment, 26–27 December 2026

- User explicitly requested pnpm/Turbo monorepo, NestJS and Supabase Cloud; this supersedes earlier backend deferral and permits updating the master prompt. Gameplay/art and v1 save semantics preserved; initial source archived in .migration-backup/pre-monorepo.zip.
- Move existing code, retain a frontend domain compatibility re-export, compile pure workspace libraries to ESM/declarations. No rewrite or phase expansion. Backend exposes only health and verified account identity; premium/payment/multiplayer remain future work.
- Use optional publishable-key-only Supabase integration. Reject secret keys in config before bundling, do not supply fake credentials, and do not apply SQL to cloud. SQL and RLS tested in memory with PGlite, no database server installed.
- Cloud snapshots use explicit account connection, revision CAS and idempotency receipts. No automatic merge/replay of money/items, no last-write-wins across devices. Preserve local/conflict and server version history. Local single-player remains independent.
- Retain database name/store/schema and origin 127.0.0.1:5173. Add metadata keys rather than upgrading/replacing existing save payloads. Cache static production assets only for offline reload after initial load.
- Windows PowerShell UTF-8 BOM in frontend package.json broke PostCSS parsing during migration; rewritten without BOM. Direct pnpm installation produced a new lockfile; npm lock retained only as historical documentation.
- Node 22.12 in this environment remains below the recommended 22.13 toolchain floor, producing warnings; do not upgrade the user's system runtime without authorization. Actual test/build evidence is in QA.

## Historical Phase 0–1 decisions

- Initial workspace contained only the 21 KB master prompt. No application, Git metadata, assets, AGENTS.md or prior progress found. Preserve the master unchanged.
- Available runtime: Windows, Node 22.12.0, npm 10.9.0; Chrome and Edge installed. Target verification: actual local Chrome headless desktop and touch-emulated 844×390 landscape. No physical handset available through this session.
- Use mandated TypeScript strict, Babylon, React and Vite. Pin packages and commit lockfile. npm metadata verifies core licenses. Initial cached dependency access failed; installation needed approved network access. Sandbox also blocked Vite child-process startup; verification runs require approved process execution.
- Courier chosen over barista to make traversal essential. No fake management dashboard or business ownership in Phase 1. Job board is Laras' physical counter and job status in phone; remote applications postponed.
- Original geometric art with warm tropical palette, awnings, sidewalk joints, planters, trees, windows, street lights and benches. No downloaded model/textures, no unlicensed audio. Development style does not satisfy eventual semi-photorealistic production art.
- Native lightweight collision spike uses bounded AABBs and sliding, suitable for this flat district. Stairs/vehicle physics deferred. Interactions have distance and raycast visibility checks.
- No music, voice, volume setting or subtitle toggle for absent audio. Dialog is readable text. Reduced motion setting is saved; presentation currently has no camera shake/bob or UI animation in either mode.
- Current one-time rent is seven days; expiration prevents sleep and allows renewal. No automatic debit. Recovery courier remains available at zero funds. More complex business accounting belongs to Phase 3.
- No deployment created. Static `dist/` is the eventual hosting artifact. Publication requires user approval at the release checkpoint.

Rendering follow-up: the first dense-district CPU4x mobile sample regressed to median50.1/p9583.5 ms. Static architecture matrices are now frozen; outer-venue building/counter visual groups are distance-culled at 18 units (Low) / 28 (Medium), while High retains the full block. Collision definitions, save state and map destinations are preserved. Culling refreshes twice per second, so distant visuals may pop into view; this is a deliberate low-cost tradeoff. The outer-route regression now explicitly runs Low to verify destinations become usable on approach. Before-optimization data: quality-before-distance-culling.json. Final measurements are recorded in PERFORMANCE.md.
