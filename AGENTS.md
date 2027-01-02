Phase 4 local functional checkpoint complete, 2 January 2027: social/household, enterable owned homes, five drivable vehicle types and Teluk Ranting exploration implemented. Verification: 108 unit/integration tests, 29 browser scenarios plus five affected scenarios rerun after final visual fixes, lint, typecheck, five workspace builds, architecture/backend and production offline smoke pass. See docs/PHASE4_DEVELOPMENT_REPORT.md. Physical-device, live authenticated cloud and final-art release gates remain open. Phase 5 has not started; Vercel remains postponed. Earlier scope/status entries below are historical.

Active scope, 2 January 2027: user postpones Vercel deployment and explicitly authorizes Phase 4. Preserve uncommitted deployment preparation without publishing. Implement social/household/property/vehicle/district progression and validate existing gameplay. No Phase 5, cloud mutations or deployment. See docs/PHASE4_CHECKLIST.md.

Vercel test deployment authorized, 1 January 2027. Root vercel.json builds only @zte/frontend and its workspace dependencies, output apps/frontend/dist. Keep Vercel Root Directory at repository root. Deployment access is pending CLI login; no live URL or remote upload is claimed. See docs/VERCEL_DEPLOYMENT.md. Earlier no-deployment entries describe previous scopes; Phase 4 remains deferred.

Keyboard comfort update, 1 January 2027: third-person auto-follow, Q/E camera rotation, F interaction and saved follow preference. Drag/touch/mouse-lock preserved; reduced motion disables auto-follow. See docs/CONTROLS_REVIEW.md. No Phase 4 work.

Current scope, 1 January 2027: user explicitly authorizes Phase 3 business/economy. See docs/PHASE3_CHECKLIST.md and docs/PHASE3_DEVELOPMENT_REPORT.md. Earlier no-Phase-3 statements below are historical. Preserve prior gameplay and v1 saves; no Phase 4, deployment or cloud mutation. Business funds must reconcile through balanced journals and paired wallet/equity transfers.

Current scope, 31 December 2026: user authorizes mobile optimization before Phase 3. See docs/MOBILE_OPTIMIZATION_REPORT.md. Preserve static-batching exclusions (colliders, interaction metadata, animated/transparent effects), independent annex visibility and reversible Low diffuse / Medium-High PBR materials. Do not claim stable 30 FPS from median alone. No Phase 3 or deployment.

Current scope, 31 December 2026: finish all Phase 2 gameplay and validate its four Master Prompt gates. See docs/PHASE2_COMPLETION_REPORT.md. Preserve lane-graph NPC routes, identity-stable pooling, contextual daily-gated dialogue, profession-specific interviews and accepted-contract courier routines. Do not enter Phase 3. Physical-device/live-cloud verification remains separate and must not be claimed from local tests.

Active continuation, 30 December 2026: Phase 2 skills/career increment. Eight skills are derived from existing mastery, training, courier XP and background; never store or replay a second XP balance. Preserve rank and routine-work gates. Specialist qualification adds 10 percentage points of base wages, scaled by performance, inside the existing exactly-once payout. See docs/PHASE2_SKILLS_REPORT.md. Stop before Phase 3.

# Zero to Empire development contract

Active continuation: Phase 2 living district increment, see docs/PHASE2_DISTRICT_REPORT.md. Preserve the 15-venue shared registry, bounded resident renderer, deterministic schedules and optional v1 district data. Do not claim drivable vehicles, rich NPC AI or physical-phone verification. Stop before Phase 3.

Current authorization: user explicitly says continue Phase 2 after reviewing cloud screenshots (7/7 structural checks pass). Implement the careers checkpoint in docs/PHASE2_CHECKLIST.md. Earlier review-only/Phase 2 prohibition statements below refer to prior turns. Preserve Phase 1 and do not enter Phase 3. Live authenticated cross-device/account validation remains pending, not a blocker to local gameplay.

Latest scope (29 December 2026): development progress/quality review only. Do not start a new phase in this review. Current evidence and unresolved live-cloud/device gates: docs/DEVELOPMENT_PROGRESS_REPORT.md. Prior authorization statements describe earlier checkpoints.

Read Zero_to_Empire_Master_Prompt_Codex.md, docs/ROADMAP.md and docs/ARCHITECTURE.md before changing gameplay. The approved 2026-12-26 architecture amendment supersedes the original single-app/backend-deferral defaults. Remain at Phase 1 until the user authorizes Phase 2.

The 28 December continuous-development request authorizes progression after prior acceptance gates, stopping after one phase. The current checkpoint fixes Phase 1 recovery before advancing. See docs/PHASE1_RELIABILITY.md. Browser tests now use 5174 for local and 5175 for intercepted provider fixtures, never real sessions. Keep cloud loading read-only and explicit; it must not enable uploads. Preserve transactional backup promotion and session-checked snapshot installation.

- Use pnpm 10.34.1 workspaces and Turbo. Do not scaffold over the existing game. Preserve world assets, gameplay, saved data and tests.
- apps/frontend owns React/Vite/Babylon, input, IndexedDB and optional cloud UI. packages/game-core has no DOM/UI/Babylon/Supabase dependency; packages/shared owns schemas/constants. packages/database owns Supabase clients/types. apps/backend is NestJS for secure server operations, optional for single-player.
- Supabase Cloud PostgreSQL is the remote database. Do not require local PostgreSQL, Docker or MySQL. PGlite is a test-only in-memory engine, not an application database/service.
- Keep IndexedDB `zero-to-empire` / `slots` and v1 game payload compatible. Save metadata has separate keys. Never merge balances/items or replay commands on sync. CAS revisions, stable retry operation IDs, explicit conflict resolution and recovery copies are mandatory.
- No service-role/secret/database password in browser env or builds. Only VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY are accepted. Server authentication uses verified Supabase getUser, not unverified token claims. Premium/payment authority must never come from client save.
- Migration SQL goes in supabase/migrations. Review before applying; this task does not authorize cloud mutation or destructive migration. Do not claim a live connection without testing real configured access. Keep .env files ignored.
- Verify `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm test:e2e`, `pnpm test:production`. Tests may need process execution permission in sandbox. Do not edit application files while browser scenarios are running. Record limitations and real results in docs/QA.md.
- Production offline cache contains only static same-origin files. Never cache auth responses, API requests, tokens or private cloud data through a service worker.
- No deployment, payments, multiplayer, telemetry or Phase 2 gameplay under this architecture refactor.
- Post-architecture audit: see [validation report](docs/ARCHITECTURE_VALIDATION.md). Also run `pnpm validate:architecture` and `pnpm test:backend`. Root typecheck must include root E2E/config and package test sources. Use Turbo watch to propagate shared-source edits.
- Pin the verified Auth bearer token to each cloud request. Check session activity/ownership inside IndexedDB write callbacks, validate sync metadata, and save current in-memory progress before conflict resolution. Never silently bypass missing Web Locks.
- Expanded Phase 1 scope/report: docs/PHASE1_DEVELOPMENT_REPORT.md. Preserve optional v1 avatar compatibility and conserved wallet/bank transfer ledger. Do not apply 202612270002_bank_integrity.sql without review; it is prepared, not deployed. E2E runs isolated on port 5174 with empty Supabase env; never use real player sessions in regression tests.

Cloud validation follow-up: user confirms bank migration applied. Do not rerun it. `pnpm validate:supabase` is public GET-only; SQL metadata inspection is in supabase/checks/phase1_readiness.sql. Authenticated live testing remains pending; never use real player sessions implicitly. No next-phase gameplay introduced.
