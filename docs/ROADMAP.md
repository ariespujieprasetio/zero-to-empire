Phase 4 local functional checkpoint complete, 2 January 2027: social/household, enterable owned homes, five drivable vehicle types and Teluk Ranting exploration implemented. Verification: 108 unit/integration tests, 29 browser scenarios plus five affected scenarios rerun after final visual fixes, lint, typecheck, five workspace builds, architecture/backend and production offline smoke pass. See docs/PHASE4_DEVELOPMENT_REPORT.md. Physical-device, live authenticated cloud and final-art release gates remain open. Phase 5 has not started; Vercel remains postponed. Earlier scope/status entries below are historical.

Active scope, 2 January 2027: user postpones Vercel deployment and explicitly authorizes Phase 4. Preserve uncommitted deployment preparation without publishing. Implement social/household/property/vehicle/district progression and validate existing gameplay. No Phase 5, cloud mutations or deployment. See docs/PHASE4_CHECKLIST.md.

Vercel test deployment authorized, 1 January 2027. Root vercel.json builds only @zte/frontend and its workspace dependencies, output apps/frontend/dist. Keep Vercel Root Directory at repository root. Deployment access is pending CLI login; no live URL or remote upload is claimed. See docs/VERCEL_DEPLOYMENT.md. Earlier no-deployment entries describe previous scopes; Phase 4 remains deferred.

Keyboard comfort update, 1 January 2027: third-person auto-follow, Q/E camera rotation, F interaction and saved follow preference. Drag/touch/mouse-lock preserved; reduced motion disables auto-follow. See docs/CONTROLS_REVIEW.md. No Phase 4 work.

Phase 3 local functional gates complete, 1 January 2027: three distinct owner businesses, reconciled inventory/accounting, failure/recovery and 7/30/90-day simulations verified. 93 unit/integration tests, 22 browser tests, lint, typecheck, all production builds, offline/backend smoke and architecture audit pass. See docs/PHASE3_DEVELOPMENT_REPORT.md for evidence and limits. Phase 4 is not started; physical-device, live authenticated cloud and final art/release gates remain open. All earlier phase-status entries below are historical checkpoints.

Current scope, 1 January 2027: user explicitly authorizes Phase 3 business/economy. See docs/PHASE3_CHECKLIST.md and docs/PHASE3_DEVELOPMENT_REPORT.md. Earlier no-Phase-3 statements below are historical. Preserve prior gameplay and v1 saves; no Phase 4, deployment or cloud mutation. Business funds must reconcile through balanced journals and paired wallet/equity transfers.

# Current optimization checkpoint - 31 December 2026

Phase 2 gameplay remains complete locally. Mobile optimization implemented: static batching, lighter Low shading, stable quality switching, isolated test caches and reliable repeated save confirmations. 82 tests and 19 browser scenarios pass. Median CPU4x rAF is now 16.7 ms, but p95 50.1 ms still misses a stable 30 FPS budget. Next: sustained slow-frame profiling and physical-handset validation; Phase 3 and deployment remain deferred. See [mobile report](MOBILE_OPTIMIZATION_REPORT.md). Older pending/completion statements below describe earlier checkpoints.

# Current phase status - 31 December 2026

Phase 2 functional scope is complete and its four Master Prompt gate groups pass local validation: five careers, scheduled residents, stable economy/time and duplicate-income prevention. 80 unit/integration tests and 18 browser scenarios pass. See [completion report](PHASE2_COMPLETION_REPORT.md). Phase 3 has not started. Next: review this checkpoint, prioritize mobile optimization (CPU4x median 50 ms), then plan Phase 3 only with authorization. Physical-handset/thermal/long-session, final art and live authenticated cloud evidence remain release gates. All earlier incomplete Phase 2 statements below are historical checkpoints.

30 December skills increment: eight skills now derive from persisted activity and qualify specialist wage bonuses across five jobs. Existing rank/entry jobs/routine work preserved. Remaining Phase 2 work: richer interviews, NPC dialogue/navigation, economy soak and physical-phone validation. Phase 3 has not started. See [skills report](PHASE2_SKILLS_REPORT.md).

# Development roadmap - 29 December 2026

## Latest: living district increment

15 destination registry, 30 scheduled resident roster with capped rendering, daily services/events, basic persistent friendships, weather and paid stop-to-stop travel are implemented; 65 unit/integration tests and 14 browser scenarios pass. See [district report](PHASE2_DISTRICT_REPORT.md). Full eight-skill/career unlocks, richer dialogue/navigation and production-device validation remain open. No Phase 3. Earlier six-destination/four-pedestrian statements refer to prior checkpoints.

## Active: Phase 2 careers increment

User authorized continuation. Four additional workplace professions are implemented and tested alongside the existing courier. See [checkpoint](PHASE2_CHECKLIST.md). Phase 2 overall remains incomplete; 30 NPCs, 15 destinations, events/weather/transport/relationships remain outstanding. Supplied live screenshot confirms all seven structural cloud checks pass; behavioral two-account/device checks remain pending. Prior review-only text below is historical.

> Follow-up cloud checkpoint: owner confirms bank migration applied; live public Auth and anonymous-denial checks pass. Authenticated isolation/Storage/two-device verification remains pending. See [Cloud Validation Checkpoint](CLOUD_VALIDATION_CHECKPOINT.md) for the read-only SQL and next actions. Earlier deployment-unknown statements below describe the prior review.

Current scope: progress/quality review and stability fixes only. No Phase 2 started. [Development Progress Report](DEVELOPMENT_PROGRESS_REPORT.md) explains gate percentages and actual feature limits; the Master Prompt retains all product requirements.

- [x] Phase 0 foundation: app runs, build/smoke pass, scope/device limitations documented (4/4 gates).
- [x] Phase 1 local slice: exploration/collision, cameras/input/settings, courier, wallet/needs, food/rent, local save/recovery, desktop/touch viewport, build/regression (8/8 gate groups).
- [x] Architecture foundation: pnpm/Turbo five workspaces, optional Nest, Supabase Cloud integration/SQL, preserved IndexedDB.
- [x] Expanded local Phase 1: account/load, adult appearance, phone apps/savings, movement modes, park/rest, shop hours and four simple pedestrians.
- [x] Review fixes: fatigue pace cap, unambiguous toast assertions, position-aware keyboard route tests. Exact rerun results in QA.
- [ ] Live cloud sign-off: confirm bank migration deployment and independently test authenticated two-account RLS/Storage, session expiry and two-device conflict recovery. User reports base migration/login/save success.
- [ ] Device sign-off: physical handset/GPU/thermal/long-session and Safari/Firefox QA.
- [ ] Phase 2: five complete careers, 30 scheduled NPCs, 15 meaningful destinations, stable time/economy and no duplicate wages.
- [ ] Phase 3: distinct coffee shop/minimarket/laundry operations, stock/cost/revenue consistency and 7/30/90-day recovery scenarios.
- [x] Phase 4: local social/household/property/vehicle/district progression and regression gates; release limits in PHASE4_DEVELOPMENT_REPORT.md.
- [ ] Phase 5: legitimate production art, animation/lighting/audio/accessibility and measured desktop/physical-mobile budgets.
- [ ] Phase 6: release checklist, privacy/rights/support/playtest, rollback and approved deployment.
- [ ] Phase 7: separate multiplayer evaluation proposal and authorization.

Later phase gates remain incomplete (0% completed); existing reusable prerequisites are not counted twice. Next: close cloud/device evidence, establish performance budgets, then define a bounded Phase 2 increment. This review ends without implementing it.
