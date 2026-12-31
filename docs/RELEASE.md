Latest verification, 31 December 2026: mobile optimization and save-notice correction pass 82 tests, 19 browser scenarios and production offline smoke. No deployment. Low shading is intentionally simplified; physical-device/thermal and p95 frame-time gates remain open. See [mobile report](MOBILE_OPTIMIZATION_REPORT.md).

Phase 2 functional checkpoint, 31 December: complete locally, not production release-ready. [Completion report](PHASE2_COMPLETION_REPORT.md) records all checks and pending quality/device/cloud gates. No Supabase migration required, no deployment and no Phase 3 work.

# Local release instructions

30 December checkpoint: skill integration passes local regression and production offline smoke; see [report](PHASE2_SKILLS_REPORT.md). No additional Supabase migration/configuration is needed. View skills through Ponsel > Profil pemain and specialist requirements at workplaces/job board. Full Phase 2 and release/device/cloud gates remain open; nothing deployed.

## Current review, 29 December 2026

Not release-ready: local vertical-slice checks do not replace physical-device/browser/soak QA, production art, authenticated live-cloud isolation or release sign-off. Nothing was deployed. See [review](DEVELOPMENT_PROGRESS_REPORT.md).

Prerequisite: Node.js 22.13+ and pnpm 10.34.1 recommended (workspace 22.12 passed checks with a toolchain engine warning). Run `pnpm install --frozen-lockfile`, then `pnpm dev`. Open http://127.0.0.1:5173, keeping the same origin as previous saves. Backend is optional: `pnpm dev:backend` listens on 127.0.0.1:3001; `pnpm dev:all` starts both. No database server/Docker installation is required. Build with `pnpm build`; serve `apps/frontend/dist/` using a static HTTP server. Nest runs with `pnpm --filter @zte/backend start` after build. Do not open index.html via file://.

Verify with `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`. E2E uses installed Google Chrome; alternatively install Playwright browsers and adjust channel. E2E auto-starts dev server. Browser requires WebGL and IndexedDB. Cloud synchronization requires Web Locks on localhost/HTTPS. Database/RLS tests use PGlite in-process memory with fixture Auth/Storage schemas, not a local PostgreSQL server or a live Supabase project.

After build, `pnpm test:production` starts a temporary preview server, checks offline reload/Continue, captures a screenshot and local frame timing, then closes its browser/server. `node scripts/backend-smoke.mjs` checks compiled Nest health and authorization failures on localhost:3101 and closes it. See QA for actual results. Do not edit application files during E2E: hot reload invalidates the scenario.

Controls: WASD move (forward configurable), mouse drag look or pause → lock mouse, E interact, C camera, Tab phone, Esc pause. Touch: joystick left, drag open world right, contextual interaction and toolbar. Approach counters from sidewalk. Laras and food are at west-side Kedai Sela; depot northeast, kos southeast. Collect before delivering. Buy then eat in phone. Rent then sleep at kos.

Save: autosaves every 30 seconds while a game is open and after commands; menus pause simulation. Pause → save/export/import/restore previous snapshot. Browser storage is origin-specific. Keep exported JSON before clearing browser data; changing host/port/origin does not share save. Optional Pause → Account & cloud save uses Supabase Auth, explicit account binding and cloud snapshots. Without env configuration it explains local mode and issues no cloud requests. Read SUPABASE_SETUP.md before enabling a project or applying SQL. No cloud credentials are included.

Production service worker supports offline reload after an initial successful online cache installation. It caches static same-origin assets only; never API/auth responses. Do not use root `dist/` left from the old scaffold. Serve `sw.js` without long immutable caching; hashed assets can use immutable caching. First visit still needs network; storage eviction can remove cached assets/saves. No automatic public deployment is configured.

Production deployment, public domain, analytics and payments are not configured or authorized. Before release: real device QA, premium art, complete notices, save migration fixtures, soak tests and hosting approval.
