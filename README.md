# Zero to Empire

Expanded Phase 1 implementation: main-menu Login/Register and guest play, Load Game, appearance choices, NUSA OS apps and virtual savings, park/warung/store, walk/run/sprint, schedules and a procedural PBR pass. See [current development report](docs/PHASE1_DEVELOPMENT_REPORT.md). Earlier validation results below are historical. Supabase base migration and login/save are reported working by the user; the new bank-integrity migration is prepared for review, not applied.


Post-architecture validation passed locally: 37 unit/integration tests, four browser scenarios, all workspace builds and offline production smoke. Live Supabase activation remains pending. See [Architecture Validation Report](docs/ARCHITECTURE_VALIDATION.md) for fixes, evidence and setup actions. `pnpm validate:architecture` checks package boundaries and credential patterns; `pnpm test:backend` checks compiled Nest routes. Dev scripts now watch and rebuild shared dependencies automatically.

Playable Phase 0–1 development slice. Original 3D tropical district, courier work, food, kos, needs and local saves. Full product contract: [master prompt](Zero_to_Empire_Master_Prompt_Codex.md).

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the printed localhost address. WASD / drag mouse / E / C / Tab / Esc, or touch joystick and buttons. Visit Kedai Sela, accept and collect a delivery, walk to Depot Ranting. Upah: Rp65,000. Food and kos work in the world, and progress persists in IndexedDB.

See [run instructions](docs/RELEASE.md), [test evidence](docs/QA.md), [architecture](docs/ARCHITECTURE.md), [roadmap](docs/ROADMAP.md), and [asset status](docs/ASSET_LICENSES.md). Phase 2 requires approval.

Architecture: pnpm 10.34.1 Workspaces + Turborepo. Use Node 22.13+ (the current 22.12 environment works with an engine warning). Existing game lives in `apps/frontend`; optional NestJS service in `apps/backend`; `packages/shared`, `packages/game-core` and `packages/database` separate schema, simulation and Supabase integration. `pnpm dev:backend` or `pnpm dev:all` starts backend when needed. Single-player does not require it.

Supabase Cloud setup is optional: copy app-specific `.env.example` files, fill your project URL and **publishable** key, and review [the setup guide](docs/SUPABASE_SETUP.md). No cloud project has been configured or migration applied. Local IndexedDB v1 saves remain compatible. Cloud conflict detection, snapshot versioning and idempotent sync are implemented and tested with local fixtures; live provider interoperability still needs staging verification.

Checks: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm test:e2e`, `pnpm test:production`. Production frontend output is `apps/frontend/dist`; Nest output is `apps/backend/dist`. See QA for current results and limitations. Development visuals are not final production art. Phase 2 has not started.
