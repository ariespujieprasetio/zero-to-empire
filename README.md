Phase 4 local functional checkpoint complete, 2 January 2027: social/household, enterable owned homes, five drivable vehicle types and Teluk Ranting exploration implemented. Verification: 108 unit/integration tests, 29 browser scenarios plus five affected scenarios rerun after final visual fixes, lint, typecheck, five workspace builds, architecture/backend and production offline smoke pass. See docs/PHASE4_DEVELOPMENT_REPORT.md. Physical-device, live authenticated cloud and final-art release gates remain open. Phase 5 has not started; Vercel remains postponed. Earlier scope/status entries below are historical.

Active scope, 2 January 2027: user postpones Vercel deployment and explicitly authorizes Phase 4. Preserve uncommitted deployment preparation without publishing. Implement social/household/property/vehicle/district progression and validate existing gameplay. No Phase 5, cloud mutations or deployment. See docs/PHASE4_CHECKLIST.md.

Vercel test deployment authorized, 1 January 2027. Root vercel.json builds only @zte/frontend and its workspace dependencies, output apps/frontend/dist. Keep Vercel Root Directory at repository root. Deployment access is pending CLI login; no live URL or remote upload is claimed. See docs/VERCEL_DEPLOYMENT.md. Earlier no-deployment entries describe previous scopes; Phase 4 remains deferred.

Keyboard comfort update, 1 January 2027: third-person auto-follow, Q/E camera rotation, F interaction and saved follow preference. Drag/touch/mouse-lock preserved; reduced motion disables auto-follow. See docs/CONTROLS_REVIEW.md. No Phase 4 work.

Phase 3 local functional gates complete, 1 January 2027: three distinct owner businesses, reconciled inventory/accounting, failure/recovery and 7/30/90-day simulations verified. 93 unit/integration tests, 22 browser tests, lint, typecheck, all production builds, offline/backend smoke and architecture audit pass. See docs/PHASE3_DEVELOPMENT_REPORT.md for evidence and limits. Phase 4 is not started; physical-device, live authenticated cloud and final art/release gates remain open. All earlier phase-status entries below are historical checkpoints.

Current scope, 1 January 2027: user explicitly authorizes Phase 3 business/economy. See docs/PHASE3_CHECKLIST.md and docs/PHASE3_DEVELOPMENT_REPORT.md. Earlier no-Phase-3 statements below are historical. Preserve prior gameplay and v1 saves; no Phase 4, deployment or cloud mutation. Business funds must reconcile through balanced journals and paired wallet/equity transfers.

Mobile optimization checkpoint: Low now uses lighter diffuse shading; Medium/High retain PBR. Static scenery is batched without changing gameplay/save formats. See [measured results and limits](docs/MOBILE_OPTIMIZATION_REPORT.md); improved median does not yet prove stable 30 FPS or physical-phone readiness.

Phase 2 consolidation (31 December 2026): five manual/routine careers, distinct workplace interviews, eight skills, 15 destinations, 30 scheduled residents, contextual friendship dialogue, events/weather and transport. See [completion review](docs/PHASE2_COMPLETION_REPORT.md) for current acceptance evidence and limits. Run `pnpm dev`; backend remains optional.

Latest Phase 2 increment: eight activity-derived skills and specialist wage qualification. Open NUSA OS > Profil pemain to see XP, levels and activity sources; workplace/job-board cards show bonus requirements. Run `pnpm dev` for frontend; backend remains optional. See [skills report](docs/PHASE2_SKILLS_REPORT.md).

# Zero to Empire

Latest Phase 2 world extension: follow the north/south end paths to outer-lane services. Community events run 14:00-16:00; evening neighbour meetings 18:00-21:00. Schedule/map in NUSA OS show locations and progression. See [district report](docs/PHASE2_DISTRICT_REPORT.md).

Phase 2 careers checkpoint is playable: visit coffee (barista), depot (warehouse), store (sales) or warung (cashier), interact, pass the interview and start a shift. Existing courier remains playable. Job board is in NUSA OS. Full Phase 2 world expansion is not complete.

Current review: [Development Progress Report](docs/DEVELOPMENT_PROGRESS_REPORT.md). Phase 0 and local Phase 1 gates pass; production art, physical-phone QA and independently verified live cloud isolation remain incomplete. No Phase 2 started.

Playable Phase 1: explore an original tropical 3D district, deliver courier parcels, buy food, rent a kos, manage needs and virtual savings, and save locally or optionally through Supabase.

## Run

Use pnpm 10.34.1 and Node >=22.13. From the repository root:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open http://127.0.0.1:5173. Optional Nest backend: pnpm dev:backend; both apps: pnpm dev:all. Single-player and frontend Supabase saves do not require Nest to run.

WASD move, Ctrl walk, Shift sprint, Q/E rotate camera, optional drag mouse look, F interact, C camera, Tab phone, Esc pause. Touch controls and pace toggle are available. Courier wages are fictional Rp65,000 per physical delivery; starting wallet Rp500,000.

## Saves and accounts

Main menu offers New Game, Continue, Load Game, Login/Register and guest play. After login, **Load cloud progress** restores an existing remote save directly; no new character or upload is required. Displaced local progress is backed up. Automatic cloud sync still requires explicit connection in the in-game cloud panel. Local backup recovery repairs the current slot before returning to play.

Supabase Cloud env is configured locally. The user manually applied the base migration and reports login/cloud-save success. The assistant verified public Auth connectivity and anonymous table denial; authenticated cross-account RLS/Storage remain unverified. Review the additional bank-integrity migration before applying; its live deployment has not been confirmed. No real env values belong in Git.

## Checks and status

pnpm lint, pnpm typecheck, pnpm test, pnpm build, pnpm test:e2e, pnpm test:production, pnpm test:backend, pnpm validate:architecture.

Browser regression uses isolated ports 5174 (local) and 5175 (mocked SDK transport); it never uses real player accounts. Frontend build: apps/frontend/dist. Backend build: apps/backend/dist.

Latest checkpoint: [Phase 1 reliability](docs/PHASE1_RELIABILITY.md). Prior features/screenshots: [development report](docs/PHASE1_DEVELOPMENT_REPORT.md). See [architecture](docs/ARCHITECTURE.md), [roadmap](docs/ROADMAP.md), [QA](docs/QA.md), [Supabase setup](docs/SUPABASE_SETUP.md) and [master specification](Zero_to_Empire_Master_Prompt_Codex.md).

Development art is not final semi-photorealistic production art. Physical-device QA remains pending. This checkpoint completes Phase 1 reliability fixes; Phase 2 has not started. No publishing or payments.

Cloud follow-up: `pnpm validate:supabase` checks public connectivity and anonymous denial without player writes. The owner confirms bank migration applied. See [cloud checkpoint](docs/CLOUD_VALIDATION_CHECKPOINT.md) for read-only schema checks and pending authenticated tests.

Latest implementation and verification: [Phase 2 careers report](docs/PHASE2_CAREERS_REPORT.md). Full living-district Phase 2 remains incomplete.
