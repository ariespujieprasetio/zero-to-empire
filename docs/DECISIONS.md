# Decisions and audit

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
