Latest performance follow-up, 31 December 2026: see [mobile optimization](MOBILE_OPTIMIZATION_REPORT.md). 82 unit/integration tests and 19 browser scenarios pass. Low median improves in CPU4x emulation, but p95 50.1 ms and physical-device/soak/cloud gates remain unresolved. No Phase 3 started.

Current status, 31 December 2026: this document is a historical review. The consolidated current result is [Phase 2 completion](PHASE2_COMPLETION_REPORT.md): 4/4 local functional gate groups, 80 unit/integration tests and 18 browser scenarios pass. Phase 3 remains unstarted; mobile 30 FPS, physical-device/soak/final-art and live cloud isolation are still unverified or unmet release-quality gates.

# Development Progress & Quality Review — 29 December 2026

> Latest continuation: [living district report](PHASE2_DISTRICT_REPORT.md). Fifteen destinations, thirty scheduled residents with capped rendering, weather, services, basic social/event systems and stop-to-stop travel are now implemented. 65 unit/integration and 14 browser scenarios pass. Earlier counts in this historical review are superseded.

> Superseded progress checkpoint: Phase 2 career implementation is now underway with four added workplace professions. See [career report](PHASE2_CAREERS_REPORT.md) and [QA](QA.md). Phase 2 overall is still incomplete; prior 0%/not-started statements below describe the earlier review.

> Follow-up cloud checkpoint: owner confirms bank migration applied; live public Auth and anonymous-denial checks pass. Authenticated isolation/Storage/two-device verification remains pending. See [Cloud Validation Checkpoint](CLOUD_VALIDATION_CHECKPOINT.md) for the read-only SQL and next actions. Earlier deployment-unknown statements below describe the prior review.

## Scope and evidence

Review of the existing implementation, not a new development phase. Sources: Master Prompt roadmap/gates, GDD, architecture amendment recorded in the Master Prompt and monorepo migration report, AGENTS, roadmap, prior QA, frontend renderer/UI/persistence, pure simulation, shared schemas, database migrations and backend boundary. No CLAUDE.md exists in the repository. No project rewrite, cloud mutation, deployment or Phase 2 implementation was performed.

Percentages below measure **completed phase acceptance gates**, not lines of code, production readiness or an estimated fraction of the entire product. Equal weight per gate group; future-phase prerequisites already delivered in Phase 1 are not counted twice. Physical-phone and live-cloud evidence are reported separately because the original Phase 1 gate explicitly accepts a mobile viewport and local saves.

| Phase                         | Verified gate completion     | Status                                                                                                                                                                                                                                         |
| ----------------------------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0: Foundation                 | 100% (4/4)                   | App runs, build succeeds, smoke passes, scope/device limitations documented.                                                                                                                                                                   |
| 1: Playable vertical slice    | 100% (8/8 local gate groups) | Exploration/collision; camera/input/settings; courier; wallet/needs; food/rent; local save/recovery; desktop/touch viewport; build/regression. Expanded local features are working. Live cloud and physical-device sign-off remain incomplete. |
| 2: Living district/careers    | 0% completed phase gates     | Only one courier career, four simple pedestrians and six destinations exist. Five full careers and the broader simulation are absent.                                                                                                          |
| 3: Business/economy           | 0%                           | No player-operated coffee shop, minimarket or laundry, stock/COGS/payroll simulation.                                                                                                                                                          |
| 4: Social/vehicles/property   | 0%                           | Kos rental is a slice primitive; no complete relationship/household/vehicle/district progression.                                                                                                                                              |
| 5: Production art/performance | 0%                           | Development art and short browser measurements do not satisfy production art, profiler and device gates.                                                                                                                                       |
| 6: Release/deployment         | 0%                           | Local production build is a prerequisite only; no release candidate, public deployment, release playtest or complete release sign-off.                                                                                                         |
| 7: Multiplayer evaluation     | 0% (not started)             | Future proposal, not an implemented milestone; detailed acceptance criteria not yet defined.                                                                                                                                                   |

There is no defensible overall completion percentage: future phases have very different scope. Phase 1 is a playable technical vertical slice, not the premium finished game.

## Working implementation

- Original 3D tropical street: keyboard/touch movement, walk/run/sprint, first/third-person cameras, obstruction/collision, nearby interaction, safe-position recovery and pause/input blocking.
- Adult appearance/background selection; Rp500,000 starting funds; fixed simulation time, calendar, day/night and five needs/reputation fields. Food, sleep and park rest change state. No offline income.
- Courier application, physical parcel pickup/delivery, pause/resume and repeat contracts. Identified ledger prevents duplicate wages; tested journey ends at Rp397,000 after food, wages and rent.
- Six destinations: coffee shop, depot, kos, park, warung and store. Basic shop hours, four scheduled walking NPCs.
- NUSA OS savings transfer, jobs/history, map, inventory, profile, schedule and settings. Savings are virtual funds conserved through the ledger, not a real bank connection.
- IndexedDB autosave/manual save, import/export, corrupt-save rejection, atomic backup restoration and reload. Optional cloud session/load/sync/conflict/recovery integration. Production static cache enables offline reload after initial installation.
- pnpm/Turbo five-workspace structure, Nest health/account boundary, shared validation and UI-independent game-core. Gameplay works with backend absent and provider configuration disabled.

## Visual and gameplay quality

PBR materials, generated noise textures, fog, directional lighting and quality-scaled shadows are implemented. The local art direction is coherent, but box-based architecture, capsule characters, repeated surfaces and sparse environment remain obvious development assets. It is **not semi-photorealistic premium art**. Character animation is procedural limb swing/breathing, without production skeletal rigs, facial animation or cinematic transitions. Night lamp pools are presentation meshes rather than a full local-light system.

The four pedestrians follow deterministic simple routes/hours; they do not provide rich AI, conversations, navigation around dynamic obstacles or social relationships. Shopkeepers are static. Building interactions occur at counters, without enterable interiors. Main-menu animated styling is not a 3D cinematic scene. These are explicit placeholders/limited implementations, not hidden finished features.

The courier/food/rent/save loop is playable. Long-term depth remains limited: one career, two basic skill counters, few consequences, no business ownership, weather, vehicles or multi-district exploration. No audio was added. Phone apps operate on real state, but job information and profile progression are intentionally basic.

## Fixes in this review

1. Tired walking previously returned speed 2.4 regardless of selected pace, making it faster than healthy walking at 2.0. The fatigue cap now respects the requested pace; regression assertion verifies walking stays 2.0 while faster paces cap at 2.4.
2. Persistence browser regression used a generic status locator that could match both an in-progress message and the prior toast. It now targets the result toast and retains the corrupt-import and backup-reload assertions. First full run: 6 passed, 1 selector failure; fixed full-run results are in QA.
3. A second browser run exposed timing-only navigation drift under variable frame pacing. Route navigation now reads the rendered minimap while holding real keyboard inputs; it does not teleport or inject game state. Final complete run: 7/7 passed.
4. Added reproducible production quality sampling at two quality/device-emulation profiles, including console/page errors, overflow, manual save/reload and screenshots: `node scripts/quality-review.mjs` after `pnpm build`.

## Supabase and security status

Supabase Cloud is the primary remote database; no local database server/Docker is needed. PGlite is an in-memory test fixture only. Real environment configuration exists locally and is ignored by Git. Pattern-based architecture scanning found no issues; that is not proof against every possible secret leak.

The user reports manually applying the base migration and successfully confirming email, logging in and saving. Prior read-only checks verified public Auth connectivity and denied anonymous table reads. This review does not upgrade those historical/user-reported observations into independently verified authenticated production tests.

Local SQL tests cover ownership, denied direct/anonymous writes, idempotent retries, revision conflict, ledger/bank validation and private recovery paths. Browser cloud tests intercept SDK transport; they do not establish live two-account isolation or real Storage access. Cloud uploads are opt-in, coalesced after important events and periodic (not every frame). No automatic merging of money/items. Backend is optional; payments and entitlement validation are not implemented features.

Still needed from the project owner: confirm deployment of `202612270002_bank_integrity.sql` after review; verify two disposable test accounts cannot read/write each other's saves or recovery objects; test same-account two-device revision conflict/recovery and signout/session expiration. Verify private Storage bucket/policies and expected Auth redirect URLs for the chosen origin. Do not send a service-role key or password to the frontend or commit real env files. No new credentials are needed for local play.

## Known issues and technical debt

| Priority                         | Finding / next action                                                                                                                                                                                |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| High before broader save rollout | Live bank migration, authenticated cross-owner RLS/Storage and real two-device conflict still unverified.                                                                                            |
| High before multi-tab support    | Web Locks serialize cloud operations, but independent local gameplay tabs can overwrite the local slot. Use one gameplay tab; add explicit single-writer ownership before claiming multi-tab safety. |
| Medium                           | Ledger cap of 10,000 entries stops growth safely but needs archival/compaction design and user-facing handling for long games. Cloud history/receipts/recovery lack retention/quota-management UI.   |
| Medium                           | Main JS about 1.98 MB (521 KB gzip), plus shader chunks. Profile actual mobile GPU/memory/network before adding district/NPC density.                                                                |
| Medium                           | Root UI and world orchestration remain large; extract feature controllers/content definitions as subsequent scope grows. Do not replace the working architecture wholesale.                          |
| Medium                           | Physical phone, Safari/Firefox, low-memory behavior, 30-minute soak and thermal/battery performance not tested.                                                                                      |
| Low                              | Node 22.12.0 is below declared >=22.13.0. Upgrade the development runtime; build also emits large-chunk and Zod annotation warnings.                                                                 |
| Low                              | Full action rebinding/accessibility and localization polish remain incomplete; some job-state labels expose raw enums.                                                                               |

## Evidence and next checkpoint

Exact rerun results: [QA](QA.md). Measurements: [performance](PERFORMANCE.md), [quality sample JSON](quality-review.json), [offline smoke JSON](production-smoke.json). Gameplay images: [desktop high](screenshots/review-desktop-high.png), [mobile low / CPU emulation](screenshots/review-mobile-low-cpu4.png). Mobile emulation is not a physical handset benchmark.

Run locally with Node >=22.13 and pnpm 10.34.1: `pnpm install --frozen-lockfile`, then `pnpm dev` and open `http://127.0.0.1:5173`. Optional backend: `pnpm dev:backend`, or both with `pnpm dev:all`. No backend or cloud connection is required for the single-player loop.

The local foundation supports planning a bounded Phase 2 increment. First close live-cloud/device verification and record a real performance budget; then extend careers and NPC scheduling incrementally toward the Master Prompt's five jobs, 30 NPCs and 15 meaningful destinations. Avoid multiplying placeholder content before simulation and performance measurements support it. This review stops here; no next-phase implementation was started.
