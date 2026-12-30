# Phase 2 completion review — 31 December 2026

User authorized completing Phase 2 as a whole, preserving the existing project and stopping before Phase 3. This report consolidates the careers, district and skills increments instead of treating each as a completed phase.

## Implemented scope

- Five playable careers: courier delivery, barista recipes, warehouse sorting, sales recommendations and cashier change. All have trained routine modes with time/energy/performance tradeoffs. Four employed careers have situational bilingual interviews, dismissal/resignation and mastery ranks; courier keeps its existing contract briefing and skill specialization progression.
- New courier routine consumes an accepted contract exactly once, requires six deliveries, workplace proximity, open hours, energy >=30 and hunger >=15. It advances two virtual hours, consumes 18 energy plus natural decay and pays 2/3 of the eligible courier wage. No offline income.
- Four distinct interview scenarios now explain why unsafe answers fail; rejecting an answer cannot grant employment or progress. Existing accepted employment and saves remain valid.
- Thirty named residents with deterministic home/commute/work/leisure/social/return schedules. Routes use the lane graph and north/south crossings rather than cutting across buildings. Schedule boundaries have continuous coordinates. Resident-to-render-slot assignment stays stable while visible, and clothing is based on identity rather than nearest-distance order. Render caps remain 6/10/14.
- Dialogue branches by personality, friendship, weather and player employment. Listening, interruption and encouragement affect persisted bonds. Advice unlocks at 10 friendship and gives contextual career/recovery guidance. Each resident grants at most one conversation reward per day, preserved across reload.
- Fifteen destinations, eight skills with specialist opportunities, day/night/weather, city events, services, transport, relationships, local/cloud save foundations remain in place.

## Acceptance and evidence

| Master Prompt Phase 2 gate | Evidence / status |
| --- | --- |
| Five jobs end-to-end | Pass: manual/routine domain regression, five 90-day simulations and full browser suite |
| Plausible NPC schedules | 30 residents sampled every second across days 0, 9 and 10; continuous routes and lane adherence pass, maximum movement <1.2 units/second |
| Stable economy and time | Five 90-virtual-day scenarios pass: manual/routine work, food, rent expiry/renewal, bank transfers and daily save round-trips |
| No duplicate income | Existing transaction IDs and tests retained; new courier routine replay/overflow tests pass |

`pnpm test`: 80 passing tests (51 core, 15 frontend, 11 database, 3 backend; unchanged database/backend results from Turbo cache). Lint and typecheck pass. All final checks are recorded below. The four Master Prompt functional gate groups are satisfied locally; this is not production release sign-off.

The first 90-day test draft failed when rent expired during a shift. The simulation correctly denied sleeping without rent; the test strategy was corrected to renew expired rent before sleep. No game rule was weakened to make this pass. These deterministic domain scenarios are not 90 days of real-time browser operation.



Final verification: **80 unit/integration tests and 18/18 browser scenarios pass (4.0 minutes)**. Lint, typecheck, all five workspace builds, architecture audit (156 imports/273 scanned files, no findings) and optional backend smoke pass. Frontend: 760 modules, main JS 2,014.60 KB / 535.17 KB gzip. Offline reload/Continue passes; production boot-to-HUD 3266 ms, no console errors.

| Measured profile | Create to HUD | Median rAF | p95 rAF | Intervals >33.34 ms |
| --- | --- | --- | --- | --- |
| desktop-high | 1740 ms | 16.7 ms | 17.1 ms | 0/360 |
| mobile-low-cpu4 | 7745 ms | 50.0 ms | 83.5 ms | 281/360 |

Both quality profiles passed save/reload with no page/console errors or horizontal overflow. These are short headless Chrome samples on desktop hardware, not handset or thermal benchmarks. Mobile CPU4x median 50 ms (~20 FPS) does **not** meet stable 30 FPS; optimization remains a documented quality/release gate. Raw artifacts: quality-review.json and production-smoke.json (UTC timestamps are 30 December; local Asia/Jakarta date is 31 December).

Screenshots: [dialogue](screenshots/phase2-dialogue.png), [desktop gameplay](screenshots/review-desktop-high.png), [mobile emulation](screenshots/review-mobile-low-cpu4.png). Dialogue capture visually inspected; no final premium art claim. Node 22.12 remains below declared >=22.13; large-chunk and Zod annotation warnings remain nonfatal.

## Compatibility and boundaries

No save schema or database migration, new dependencies, secrets, cloud mutations or deployment. Skills continue deriving from existing progress. Dialogue uses existing bonds/claim fields. NPC positions derive from simulation time; time skips intentionally move schedules forward. Single-player remains independent of backend/authentication.

NPCs use a fixed walkable graph, not general navmesh pathfinding or reciprocal crowd avoidance. They can overlap one another and are culled when entering simulated work/home; interiors are not newly modeled. Appearance remains development art. Advice is useful guidance, not an unimplemented quest/reward. No drivable vehicles, businesses, multiplayer or premium payments were added.

Physical-handset GPU/thermal/long-session QA and authenticated live two-account/device Supabase/Storage behavior remain unverified. Desktop CPU-throttled mobile emulation must not be described as a physical-phone benchmark. Phase 3 has not started.

## Try the completed flows

Run `pnpm dev`, using the same browser origin as existing saves. Visit each workplace for its interview; open Ponsel > Profil pemain for eight skills. After six courier deliveries, accept a new contract at Kedai Sela and choose the trained route instead of picking up the parcel. Visit Balai Warga 18:00–21:00; listen/encourage on different gathering days to unlock advice. Optional backend: `pnpm dev:backend`. No additional Supabase setup is required by this increment.
