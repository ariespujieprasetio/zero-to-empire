# Phase 3 — business and economy

1 January 2027. User explicitly authorized this phase. No Phase 4, deployment, external account operation or cloud migration.

## Implemented

Three owner-operated counters extend existing venues without replacing career gameplay:

| Business | Location | Inputs / output | Owner tasks |
| --- | --- | --- | --- |
| Coffee | Coffee shop (-5, -3) | Beans + milk / drink | Espresso, milk, serve |
| Minimarket | Store (5, -21) | Water + two snacks / basket | Scan water, scan snacks, calculate change |
| Laundry | Workshop (-22, 10) | Detergent + packaging / batch | Sort, wash, wait one virtual hour, dry/pack |

Each has equipment, prepaid lease, stock at weighted cost, regular/express suppliers, deliveries, adjustable price, bounded demand, weekly competitor discounts, customer satisfaction, condition/maintenance, marketing, worker and manager recruitment. Workers add capacity; manager automation unlocks after three completed sessions and sufficient satisfaction. One session per virtual day per business; manual tasks and explicitly evaluated manager work consume game time/needs. Upfront shift wages/utilities remain expenses even if the player cancels. Mistakes reduce units sold, not consumed stock. No passive offline income or recurring unattended debt.

Original bounded 3D counter/equipment/order props reflect ownership and active work. Their enabled state updates only when the persisted business revision changes, avoiding per-frame mesh property writes. Management and reports also appear in Phone → Businesses. These are functional development-art props, not a completed premium art pass. Existing destination interactions and careers remain.

## Accounting and recovery

Personal wallet and business cash are separate. Capital transfers reference exactly one personal ledger entry and one matching equity entry. Business journals balance to zero and have ordered unique IDs; invalid prefixes, stock values, transit/WIP reconciliation, overflow and unmatched transfers are rejected. Commands clone, validate and then atomically replace state fields. Expected revisions reject stale requests. Sales clear WIP into COGS exactly once. Cancellation records stock loss, allowing the player to resume employment and recapitalize later.

Lifetime P&L shows sales minus COGS and recorded expenses; funding/withdrawal are equity, equipment is an asset, rent is expensed when prepaid. This is a deliberately simplified accounting model: no depreciation, tax, accrual rent allocation, credit, real payment or server-authoritative economy. UI explains these choices and exposes the latest journal entries and expense breakdown.

Optional `businesses` data preserves version-1 saves without this field. IndexedDB, export/import and cloud adapters continue transferring validated full snapshots; no command replay/merging. Older app builds must not write extended saves because they cannot preserve fields they do not know. Existing Supabase CAS/RLS architecture remains unchanged; live authenticated business-save sync is not independently verified in this checkpoint. Offline data is editable and never entitlement/payment authority.

## Validation status

- Unit/integration suite: 93 tests pass, including 11 new business tests.
- Seeded day-cycle simulations: 7, 30 and 90 days for every business, validating each saved/reloaded state. Correct operation produces positive cumulative profit by day 30/90; low pricing/mistakes incur losses and can recover after recapitalization/repricing.
- Lint and typecheck: passed.
- Browser regression: 22/22 pass (4.6 minutes), including three new owner workflows, mid-session IndexedDB reload, mobile laundry layout and prior career/courier/bank/recovery/cloud-fixture flows. No page errors in the new business scenarios.
- Production build: all five packages pass. Main JS 2,035.63 kB / 542.47 kB gzip; existing large-chunk/Zod annotation warnings remain.
- Final production smoke: offline reload/continue passes without backend, boot to HUD 3,040 ms, 179 rAF samples median 16.7 ms / p95 17.0 ms, no console errors. Local headless desktop sample, not a sustained/physical-phone benchmark.
- Nest smoke: health, unauthenticated 401, unconfigured auth 503 and absent payment route 404 pass.
- Architecture audit: 200 imports checked, no findings; credential pattern scanning is not proof of absence of every possible secret. No credentials were printed or changed.

During implementation, a negative-zero revenue presentation was corrected and the dedicated 90-day simulation was given an appropriate 30-second test budget. Initial sandbox worker EPERM was resolved by rerunning with process execution permission; it was not a game failure. All stated checks subsequently passed.

After changing visual refreshes to run only on business revision changes, lint/typecheck/build were rerun successfully and all four affected browser scenarios (three businesses plus quality switching) passed again. The full 22-scenario regression above preceded that final renderer-only optimization.

Screenshots: [coffee gameplay](screenshots/phase3-coffee-world.png), [minimarket gameplay](screenshots/phase3-market-world.png), [laundry touch viewport](screenshots/phase3-laundry-world.png).

Final short performance sample (headless Chrome, fresh game with camera movement, 360 rAF intervals per profile): desktop High boot 1,638 ms, median 16.7 / p95 17.1 ms, 0 slow frames; mobile Low CPU4x boot 7,251 ms, median 33.3 / p95 50.1 ms, 158 intervals above 33.34 ms. Both save/reload with no runtime errors or horizontal overflow. **Stable 30 FPS mobile is not achieved.** The median is worse than the previous checkpoint's 16.7 ms sample; these sequential samples are not controlled A/B evidence or a measurement of active-business rendering alone. Keep sustained profiling and physical-device testing open rather than claiming an improvement. Raw results: [quality-review.json](quality-review.json), [production-smoke.json](production-smoke.json).

## Play

Run `pnpm dev`, continue an existing save or start a game. Visit a counter and interact. Open a business with at least Rp150,000 (Rp300,000 gives more working capital), buy equipment, order both supplies and receive them at the counter. Express supplies are immediately ready; regular supplies arrive after 30 virtual minutes, or 60 on disruption days. Set a viable price, start an owner session during 08:00–20:00 and complete its tasks. Check the phone report before withdrawing funds needed for the next stock order. Renew the lease after seven days and maintain worn equipment. Cancel unfinished work if you need to resume another job.

## Remaining release limitations

Physical-phone/thermal/30-minute validation and authenticated two-account/cross-device cloud checks remain pending. Desktop/touch-emulated browser checks do not replace them. The established Node version warning (22.12 installed versus >=22.13 required) and large Babylon bundle remain. Journal capacity is bounded (4,000 entries/business); very long saves eventually require a separately designed safe archival migration. No data is silently truncated. Product art/animation polish remains Phase 5 work.

Stop after Phase 3. Recommended next development phase is Phase 4 only after this report is reviewed and the user authorizes continuation.
