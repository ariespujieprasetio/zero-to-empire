# Zero to Empire

Current review: [Development Progress Report](docs/DEVELOPMENT_PROGRESS_REPORT.md). Phase 0 and local Phase 1 gates pass; production art, physical-phone QA and independently verified live cloud isolation remain incomplete. No Phase 2 started.

Playable Phase 1: explore an original tropical 3D district, deliver courier parcels, buy food, rent a kos, manage needs and virtual savings, and save locally or optionally through Supabase.

## Run

Use pnpm 10.34.1 and Node >=22.13. From the repository root:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open http://127.0.0.1:5173. Optional Nest backend: pnpm dev:backend; both apps: pnpm dev:all. Single-player and frontend Supabase saves do not require Nest to run.

WASD move, Ctrl walk, Shift sprint, drag mouse look, E interact, C camera, Tab phone, Esc pause. Touch controls and pace toggle are available. Courier wages are fictional Rp65,000 per physical delivery; starting wallet Rp500,000.

## Saves and accounts

Main menu offers New Game, Continue, Load Game, Login/Register and guest play. After login, **Load cloud progress** restores an existing remote save directly; no new character or upload is required. Displaced local progress is backed up. Automatic cloud sync still requires explicit connection in the in-game cloud panel. Local backup recovery repairs the current slot before returning to play.

Supabase Cloud env is configured locally. The user manually applied the base migration and reports login/cloud-save success. The assistant verified public Auth connectivity and anonymous table denial; authenticated cross-account RLS/Storage remain unverified. Review the additional bank-integrity migration before applying; its live deployment has not been confirmed. No real env values belong in Git.

## Checks and status

pnpm lint, pnpm typecheck, pnpm test, pnpm build, pnpm test:e2e, pnpm test:production, pnpm test:backend, pnpm validate:architecture.

Browser regression uses isolated ports 5174 (local) and 5175 (mocked SDK transport); it never uses real player accounts. Frontend build: apps/frontend/dist. Backend build: apps/backend/dist.

Latest checkpoint: [Phase 1 reliability](docs/PHASE1_RELIABILITY.md). Prior features/screenshots: [development report](docs/PHASE1_DEVELOPMENT_REPORT.md). See [architecture](docs/ARCHITECTURE.md), [roadmap](docs/ROADMAP.md), [QA](docs/QA.md), [Supabase setup](docs/SUPABASE_SETUP.md) and [master specification](Zero_to_Empire_Master_Prompt_Codex.md).

Development art is not final semi-photorealistic production art. Physical-device QA remains pending. This checkpoint completes Phase 1 reliability fixes; Phase 2 has not started. No publishing or payments.
