Phase 4 implementation, 2 January 2027: optional progression schema now covers adult relationships/households, two properties with enterable interiors, five drivable vehicle types, a compact harbour district and derived milestones. Core actions remain atomic and revision-checked; existing economy and saves are preserved. See docs/PHASE4_DEVELOPMENT_REPORT.md for scope, evidence and limits. Deployment remains postponed; no Phase 5 work.

Keyboard comfort update, 1 January 2027: third-person auto-follow, Q/E camera rotation, F interaction and saved follow preference. Drag/touch/mouse-lock preserved; reduced motion disables auto-follow. See docs/CONTROLS_REVIEW.md. No Phase 4 work.

Phase 3: shared/business.ts owns the optional v1 schema and journal invariants; game-core/business.ts owns atomic revision-checked commands and report projections; Businesses.tsx presents venue/phone operations; businessWorld.ts adds bounded original props excluded from static batching. No DOM/provider dependency enters core, no new backend requirement or cloud SQL migration. See PHASE3_DEVELOPMENT_REPORT.md for accounting and old-client compatibility limits.

Current scope, 1 January 2027: user explicitly authorizes Phase 3 business/economy. See docs/PHASE3_CHECKLIST.md and docs/PHASE3_DEVELOPMENT_REPORT.md. Earlier no-Phase-3 statements below are historical. Preserve prior gameplay and v1 saves; no Phase 4, deployment or cloud mutation. Business funds must reconcile through balanced journals and paired wallet/equity transfers.

Mobile renderer checkpoint: staticBatch.ts groups eligible opaque root meshes by material/spatial cell and preserves separate colliders/targets/animated effects. Annex visibility groups batch independently. materialQuality.ts caches Low diffuse variants and restores original PBR on Medium/High; no state/schema or game-core changes. Pointer-event auto-picking is disabled; explicit gameplay/camera rays remain. See MOBILE_OPTIMIZATION_REPORT.md.

Vite optimizer caches are isolated for app/local-E2E/cloud-fixture-E2E through a whitelisted server-only ZTE_TEST_CACHE_SCOPE. Concurrent test servers no longer share the dependency-cache rename target; frontend environment allowlisting stays unchanged.

Phase 2 consolidation (31 December): navigation.ts owns deterministic lane-graph routes; district.ts owns continuous schedules and daily-gated contextual dialogue; livingDistrict.ts preserves resident identity when reusing 14 render slots. interviews.ts owns bilingual profession scenarios. Courier routine is an accepted-contract command using the same ledger ID as manual delivery, with payment validation before time/progress mutation. No schema or Supabase migration. See PHASE2_COMPLETION_REPORT.md.

Skill integration (30 December): game-core/skills.ts is a pure projection of existing v1 state; no extra mutable XP balances, schema change or database migration. Skills.tsx presents the projection and specialization requirements. Qualification is checked before award; wages use integer percentage arithmetic and the existing ledger idempotency boundary. Reading, reloading and syncing cannot award XP. See PHASE2_SKILLS_REPORT.md.

# Architecture

## Living district extension

Shared DISTRICT registry supplies positions/hours/names/colors; game-core owns pure schedules/weather/services/events/social commands. Optional v1 district payload stores daily claims/training/bonds. Renderer reuses 14 NPC models with 6/10/14 visible caps and 2Hz proximity selection. A single rain line mesh avoids per-drop scene allocation. Transport synchronizes state and player transform. No database migration or backend dependency. See PHASE2_DISTRICT_REPORT.md.

## Phase 2 careers extension

Optional `careers` payload in shared schema preserves v1 saves with no career field. game-core/careers.ts owns registry, proximity/hour/needs guards, interviews, deterministic persisted tasks, evaluation, rank and idempotent ledger wages. UI/Careers renders localized venue tasks and a read-only job overview with resignation on the phone. No new backend dependency or cloud migration. Old client builds must not edit extended saves, because they do not preserve new optional fields. Existing snapshot/SQL ledger validation remains in force; career state is offline-editable and not premium authority.

## Review, 29 December 2026

Five workspace boundaries retained; 111 imports checked with no audit findings. No local database service required. Fatigue now caps requested movement speed without accelerating walking. Current validation, cloud evidence distinctions and local multi-tab limitation: [review](DEVELOPMENT_PROGRESS_REPORT.md).

## Phase 1 save/load reliability

restoreBackup promotes backup to current in a single transaction. installCloudSnapshot writes validated state and revision together, preserving displaced state/meta and checking session activity within callbacks. CloudSession.loadCloud performs a verified read under Web Locks and never commits remotely or enables auto-sync. UI replacement guards block inputs and old-state autosaves. Babylon scene readiness gates the playable HUD. Additional E2E server at 5175 uses only mocked provider transport. See PHASE1_RELIABILITY.md.


## Expanded Phase 1

Pure time/schedule/skills/movement helpers now live in game-core/life.ts; bank transfers use the existing immutable wallet ledger and derived savings. Shared validation rejects invalid bank prefixes. The optional avatar extension preserves v1 input compatibility. Phone.tsx owns functional phone apps; livingDistrict.ts owns scene resources and deterministic pedestrian presentation. E2E starts a separate Vite on 5174 with blank provider env, avoiding real cloud accounts. Optional additive bank SQL is in 202612270002_bank_integrity.sql; review before application. See PHASE1_DEVELOPMENT_REPORT.md for scope and evidence.


Post-refactor validation and activation gates: [ARCHITECTURE_VALIDATION.md](ARCHITECTURE_VALIDATION.md). Root development uses Turbo watch with interruptible application tasks, rebuilding dependencies before restarting consumers. Root typecheck includes package tests and root E2E/config sources.

Cloud adapters pin the exact verified bearer token to requests. IndexedDB writes validate metadata and check active-session ownership inside transactions. Conflict choices persist newest in-memory progress before replacement; absent remote snapshots permit local recovery. Vite explicitly loads apps/frontend env regardless of launcher directory.

## Current monorepo — approved amendment, 27 December 2026

| Workspace           | Responsibility                                                                                                            |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| apps/frontend       | Existing React/Vite/Babylon game, input, rendering, UI, IndexedDB, cloud adapter lifecycle and production offline cache   |
| apps/backend        | Optional NestJS service: health and authenticated account boundary; no payment/entitlement/multiplayer implementation     |
| packages/shared     | Version-1 game schema, validation, types, balancing constants and sync contracts                                          |
| packages/game-core  | Existing pure gameplay commands/clock plus snapshot synchronization state machine; no UI, renderer or Supabase dependency |
| packages/database   | Typed Supabase client/config, save RPC adapter, private Storage utility; schema types maintained against SQL              |
| supabase/migrations | Reviewed versioned SQL, never applied automatically                                                                       |

pnpm 10.34.1 resolves `workspace:*`; pnpm-lock.yaml is authoritative. Turbo builds dependency packages before consumers; shared libraries emit ESM + declarations into dist. Frontend remains localhost:5173, backend defaults to localhost:3001 and is unnecessary for gameplay. Root `pnpm dev` runs frontend only; `pnpm dev:all` adds backend. The prior root source/config/lockfile is preserved in `.migration-backup/pre-monorepo.zip`; the historical npm lockfile is also in docs/legacy-package-lock.json.

```mermaid
flowchart LR
 F[Frontend / Babylon and React] --> C[game-core commands and clock]
 C --> S[shared schemas and types]
 F --> L[IndexedDB local save]
 L --> Y[game-core SaveSynchronizer]
 Y --> D[database Supabase adapter]
 D --> A[Supabase Auth]
 D --> P[Supabase Cloud PostgreSQL / RLS / CAS RPC]
 D --> R[Private recovery Storage]
 B[NestJS optional server] --> A
 B --> S
```

### Save and sync rules

Keep IndexedDB database `zero-to-empire`, version 1, store `slots`, and v1 GameState. `current`/`backup` remain compatible with old Continue/import/export. Add `cloud-meta` and `cloud-recovery` keys; they are not game inventory. A corrupt current snapshot never replaces a valid backup. Local writes are atomic; autosave remains 30 seconds and important commands.

Optional cloud login does not auto-upload. Explicit connect binds the local progress to the selected account, resetting its cloud base revision on account changes. Auth state changes stop in-flight synchronizers; a stale response cannot acknowledge or replace a different account's local progress. Cloud work is coalesced after save events (5 seconds) and polled every 60 seconds; Web Locks serializes cloud operations across browser tabs. Use a single active gameplay tab: the old in-memory gameplay state in a second tab is not automatically reconciled.

An operation stores expected revision, UUID and validated whole snapshot in IndexedDB **before** sending. A lost response retries the same operation ID; server receipts return the original revision. SQL serializes owner/slot writes and compares expected revision. Changes on another device yield a conflict rather than a blind overwrite. Choosing cloud backs up current local progress; choosing local preserves remote recovery and commits a new cloud revision. Neither path merges balances, unions inventory nor replays rewards. New local changes made while a request is pending remain local and are synced later. Cloud version history and recovery objects are append-only; retention UI/quota management remain future work.

Schema version and cloud revision are separate. Version 1 remains the only game schema; unknown versions reject without wiping data. `save_versions` records historical snapshots; `save_operations` keeps retry receipts. SQL checks owner, size, schema marker, safe integer money/ledger uniqueness/balance and inventory bounds; complete gameplay schema validation runs in shared code. This is consistency/ownership protection for editable offline single-player saves, not anti-cheat or premium authority.

### Security and availability

Only public Supabase project URL and `sb_publishable_…` key are accepted in frontend configuration. Vite rejects secret/unknown browser env settings before bundling; .env files are ignored. RLS grants authenticated owner reads only; writes go through a fixed-search-path authenticated RPC with auth.uid(), no caller-supplied owner. Storage uses private owner-prefixed JSON objects. Nest getUser verifies bearer tokens with Auth; absent config fails closed. Future sensitive routes must separately validate roles, ownership, request bodies and entitlement; no such business operations are exposed now.

Production service worker caches only static same-origin assets after the first successful online load, enabling offline reload/Continue. It never caches Supabase/API responses. IndexedDB remains the save source and no offline income is granted. Browser storage can be cleared/evicted; exported saves remain the portable recovery option.

Supabase Cloud environment is configured locally. The user reports base migration/login/save success; authenticated two-account isolation, Storage and bank migration deployment are not independently verified. Tests use fake IndexedDB/cloud ports and PGlite with fixture Supabase Auth/Storage schemas. No local database service or cloud migration is required to develop/play. See SUPABASE_SETUP.md for the staging review gate and live interoperability checks.

## Historical Phase 1 module design (paths now relocated)

The following records the original design. `src/*` paths now refer to `apps/frontend/src/*`, except domain schema/logic extracted to shared/game-core above. Its earlier no-backend assumption is superseded by the approved amendment.

```mermaid
flowchart LR
 Input[Keyboard / pointer / touch] --> World[Babylon World]
 World --> Clock[FixedClock]
 Clock --> State[Typed GameState]
 UI[React overlay] --> Commands[Domain commands]
 Commands --> State
 State --> UI
 State --> World
 State --> Validate[Zod and ledger invariants]
 Validate --> IDB[IndexedDB current + backup]
 IDB --> Validate
```

`src/domain/game.ts`: domain types, balance configuration, deterministic fixed-step clock, commands and ledger. No Babylon/React dependencies. Command guards make delivery exactly-once and enforce costs/inventory; UI also validates proximity to destination.

`src/game/world.ts`: engine lifecycle, original procedural district, bounded axis-separated circle/AABB movement collision, raycast obstruction/interaction checks, third-person obstruction camera, input disposal. Native Babylon mesh collision flags support picking; no external physics WASM dependency. Movement is capped against tab wake-up deltas.

`src/main.tsx`: React orchestration and overlay, menu focus/input guards, localized state-driven HUD. Render loop is owned by World, not React. UI refresh throttled to about 6 Hz. `src/ui/i18n.ts`: ID/EN dictionary. `src/persistence/save.ts`: version 1 schema, atomic current/backup transactions, validation before save/load/import; no migration needed before any older released version exists. Unknown versions rejected, never silently reset.

Save contains character, time, money/ledger, needs, minimal inventory, courier, XP/reputation, tutorial, rent, location and settings. Future business/NPC/social state is absent until implemented. Snapshot cloning occurs before asynchronous IDB operations. Autosave every 30 seconds and important commands; pause/export available. Failed saves are reported in UI. Import capped at 2 MB.

Extension seams: split domain into career/economy/time modules as complexity warrants; introduce data registries for expanded content; renderer reads simulation state. Future seeded events, inventory quantities, payroll and recurring obligations must process crossed intervals, not frame checks. The optional backend/cloud foundation is described above; no gameplay networking or multiplayer was introduced.

Rendering follow-up: the first dense-district CPU4x mobile sample regressed to median50.1/p9583.5 ms. Static architecture matrices are now frozen; outer-venue building/counter visual groups are distance-culled at 18 units (Low) / 28 (Medium), while High retains the full block. Collision definitions, save state and map destinations are preserved. Culling refreshes twice per second, so distant visuals may pop into view; this is a deliberate low-cost tradeoff. The outer-route regression now explicitly runs Low to verify destinations become usable on approach. Before-optimization data: quality-before-distance-culling.json. Final measurements are recorded in PERFORMANCE.md.
