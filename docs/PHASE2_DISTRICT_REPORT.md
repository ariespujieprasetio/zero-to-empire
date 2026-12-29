# Phase 2 — living district checkpoint

This extends the verified career checkpoint without starting Phase 3. Existing five playable job loops, v1 saves, bank and hybrid persistence remain in place. No cloud schema or player data changes.

## Implemented scope

- A shared registry defines **15 meaningful destinations**: the original six plus clinic, library, community hall, workshop, shelter, market, fitness court and two transit stops. Exterior kiosks/buildings, markers, signs and connecting outer lanes are original procedural geometry. Reach outer lanes at the north/south ends of the central street (z ±26).
- Clinic treatment costs Rp25,000 and restores up to 40 health; market sells three meals for Rp45,000. Library/workshop trade fees, time and energy for finance/technical XP with diminishing gains. Fitness exchanges time/energy for health/happiness. Community help increases reputation/happiness. Shelter offers free daily recovery for a broke or exhausted player. Daily services retain their claimed day through save/reload.
- Transit transfers between the two stops for Rp5,000 and 20 virtual minutes, arriving on the accessible lane. This is explicit fast travel, **not a drivable bus or simulated vehicle**. Player renderer position is synchronized after domain movement so the next frame cannot overwrite the arrival.
- **30 named adult residents** have deterministic home/work/walking/evening-meeting schedules across three shift groups. Interior work/home states are simulated but not rendered. A fixed pool of 14 lightweight character models renders up to 6/10/14 nearby residents on Low/Medium/High; selection updates at 2Hz and movement follows simulation time each frame. Existing static counter staff remain separate decorative characters. No claim of 30 simultaneous animated models, pathfinding or collision avoidance.
- Three residents attend the community hall at 18:00–21:00, rotating over ten virtual days. Listening/interruption choices change a saved friendship score once per resident per day. Dialogue is a basic shared introduction, not rich branching conversation or romance.
- Community activity (alternating hall/library by day) is available 14:00–16:00. Participation spends one virtual hour and changes happiness/reputation once per day. Missed activities do not award offline rewards or penalties.
- Clear/overcast/rain conditions are derived from simulation time in three-hour virtual blocks. Rain changes lighting/fog and adds one bounded line-mesh effect; reduced motion suppresses falling streaks. Weather is presentation only, not wet-road physics or an economic modifier.

## Data and boundaries

`packages/shared/src/district.ts` is the venue source of truth used by world, hours, localization and map. The optional `district` save extension contains training, day-claim keys and bonds. Old v1 payloads load without it. Weather and resident positions reconstruct from saved time; no background/offline tick or per-frame save.

`game-core/district.ts` validates proximity, hours, affordability, inventory capacity and daily gates. Financial operations use the existing identified integer ledger. Active career shifts block district services, preventing unrelated time skips during a shift. All changes still autosave through the existing frontend persistence path. Older builds must not edit extended saves because their parsers do not retain unknown fields.

## Verification and evidence

See QA for final execution results. New domain tests cover registry counts, deterministic schedules/weather, active-render caps, persistent daily claims, insufficient funds/closed/remote/capacity rejection without mutation, distinct service outcomes, transit positions/costs, event windows and non-repeatable friendship gains. New browser scenarios walk to all nine added destinations, buy training, ride transit, reload at the arrival stop and verify saved XP; an explicit imported evening fixture tests conversation and bond persistence.

Screenshots: [outer district](screenshots/phase2-outer-district.png), [neighbours](screenshots/phase2-neighbours.png). These are real browser captures. The evening scenario uses a labeled local fixture to exercise a time window; it is not a live cloud account.

## Remaining limitations / next work

This is still development art: simple buildings, capsule residents, simple gait and sparse street detail. No physical handset or sustained thermal benchmark. The new destinations do not have enterable interiors. Route transitions between abstract work/home and street states may pop at schedule boundaries; the render pool also changes at distance boundaries. NPC identity is persisted for relationships but individual wardrobe and dialogue variety remain limited.

Finance/technical training records usable progression data but is not yet wired into all career eligibility/skill unlocks. The full eight-skill design, varied interviews/social dialogue, detailed city events, vehicle control and production-quality NPC navigation remain outstanding. Accordingly Phase 2 overall stays open; do not mark Phase 3 ready solely from destination/NPC counts. Next checkpoint should deepen skill/career/social dependencies and profile the denser renderer before adding more content.

Bug fixed during runtime testing: the old north-side decorative house blocked the new connector. Moving it two units south preserves the asset and leaves the z26 path traversable. The initial route-test failure remains recorded in QA; final rerun results are recorded there.

Final browser rerun: **14/14 passed in 3.5 minutes**, including the formerly blocked outer route and paid transit/reload. Unit/integration: **65 passed**. Lint, root/workspace typecheck, production build, backend smoke and architecture audit pass. No live-cloud mutation, credentials changes or Phase 3 development.

Rendering follow-up: the first dense-district CPU4x mobile sample regressed to median50.1/p9583.5 ms. Static architecture matrices are now frozen; outer-venue building/counter visual groups are distance-culled at 18 units (Low) / 28 (Medium), while High retains the full block. Collision definitions, save state and map destinations are preserved. Culling refreshes twice per second, so distant visuals may pop into view; this is a deliberate low-cost tradeoff. The outer-route regression now explicitly runs Low to verify destinations become usable on approach. Before-optimization data: quality-before-distance-culling.json. Final measurements are recorded in PERFORMANCE.md.

Final optimized build regression: **14/14 browser scenarios pass (3.4 minutes)**, including traversal at Low quality. Fixed a frame-timing-dependent park regression by waiting on actual interaction/position instead of elapsed key-hold time. No gameplay assertions were removed. Lint/typecheck/build pass.

Optimized production verification: offline reload/Continue passed; no captured console errors. Quality profiles passed save/reload and horizontal-layout checks. Desktop High median16.7/p9517.0 ms; mobile Low CPU4x median33.5/p9566.8 ms (360 rAF samples each). Mobile median improved from50.1 ms before optimization but steady30FPS and physical-handset performance are not established. See PERFORMANCE.md and quality-review.json.
