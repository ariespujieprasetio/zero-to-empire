# Phase 2 — workplace careers increment

Phase 2 is authorized and now in progress. This checkpoint implements the career expansion, not the entire living-district phase. Phase 3 has not started. The user's Supabase SQL screenshots show 7/7 structural checks passing; authenticated multi-device/account/Storage behavior remains unverified and is not being treated as a blocker to local gameplay.

## Implemented

The original courier loop remains. Four new professions are playable at physical locations; a phone job board describes openings but cannot start work remotely.

| Profession      | Venue         | Manual task                                                   | Perfect base wage |
| --------------- | ------------- | ------------------------------------------------------------- | ----------------- |
| Barista         | Kedai Sela    | Follow a three-stage latte or americano recipe                | Rp45,000          |
| Warehouse staff | Depot Ranting | Sort fragile, chilled and dry packages to appropriate storage | Rp50,000          |
| Sales assistant | Toko Rukun    | Match recommendations to customer needs and budget            | Rp55,000          |
| Cashier         | Warung Pagi   | Calculate change for three baskets from cash tendered         | Rp48,000          |

These are short workplace UI mini-games over the existing 3D scene. They require walking to the venue, but do not yet animate physical coffee tools, package handling or customer conversations. No production art upgrade is claimed.

Interviews, opening hours, one regular employer at a time, needs thresholds, performance evaluation, warnings, dismissal after two poor shifts, voluntary resignation and reapplication are implemented. Two strong manual shifts unlock routine work and rank 1. Rank caps at 3 and adds 20% wage per rank. Mastery gains diminish after 12. This is per-profession mastery, not the full eight-skill product specification.

Each manual task advances 20 virtual minutes and costs 3 energy plus natural decay: a full shift consumes one virtual hour and 9 energy plus decay. Trained routine work explicitly advances two hours, costs 18 energy plus decay and receives 2/3 performance. Nothing runs while offline. A shift can finish after closing time if it began during the allowed hours. Closing the panel pauses task progress; abandoning gives no wage. Active courier contracts block new regular shifts, and active regular shifts block a new courier contract.

Every answer is tied to a persisted shift id and step. Reload retains the exact deterministic task variant and mistakes. Finishing pays once through the existing identified integer ledger; rejected payouts leave completion state untouched. All four careers are gated by simulation position as well as venue UI. ID/EN copy is kept in a dedicated dictionary.

## Compatibility and architecture

- Optional `careers` field extends version-1 saves. Old v1 saves without it load unchanged; newly created career state persists through the existing local/cloud snapshot pipeline.
- Do not edit these extended saves with older application builds: old schema parsers do not preserve fields they do not know. Keep devices on the same application version.
- Shared schema owns bounded typed career data; game-core owns registry, tasks and commands; frontend owns display/input. No new dependency, database migration, backend requirement or cloud data change.
- Cloud financial/ownership validation remains unchanged. Offline career metadata is editable by the player and is not server-authoritative or premium entitlement evidence.

## How to play

Run `pnpm dev`, open `http://127.0.0.1:5173`, continue or create a character. Walk to a workplace and press E (or tap Interact), complete the interview, then choose **Mulai shift manual**. Finish the three tasks and choose **Evaluasi dan terima upah**. Phone → job board shows careers/mastery; resignation is available when no shift is active. Finish a courier contract before starting another shift.

## Verification

Final command results are recorded in QA. Career unit tests cover all four professions, duplicate/stale actions and payouts, saved-step resume, wrong location/hours/needs, courier conflicts, promotion, routine costs, dismissal/reapplication, payout overflow atomicity and old-save validation. Browser tests physically walk to each venue, answer tasks, reload after task 1, continue and verify wages. Screenshots are actual browser captures, not mockups.

- [Barista](screenshots/phase2-barista.png)
- [Warehouse](screenshots/phase2-warehouse.png)
- [Sales](screenshots/phase2-sales.png)
- [Cashier](screenshots/phase2-cashier.png)

## Remaining Phase 2 work

The district still has six destinations and four simple pedestrians. The target 30 scheduled NPCs/15 meaningful destinations, city events/weather, basic transport/relationships and broader skill/interview depth are not delivered here. Courier progression still uses its original contract model, rather than regular-employer promotions. Interview content is a shared introductory question; task variants are deliberately small. Art remains procedural development geometry. Physical-handset and long-session benchmarks remain pending; do not reuse prior short frame timings as evidence of this build's sustained performance.

Next checkpoint: expand the NPC/content scheduler with measured active-render budgets, meaningful destinations and varied career content, preserving this save/transaction foundation. Full Phase 2 acceptance remains open.

Tests: 59 unit/integration pass; 11/11 full browser scenarios plus 1/1 dedicated touch-workplace scenario pass. Architecture audit: 125 imports, no findings. Screenshots were inspected; the mobile task controls fit the scrollable landscape dialog. [Mobile task](screenshots/phase2-mobile-task.png). Existing Node >=22.13 recommendation and large-chunk/Zod warnings remain.

Final-source checks: lint, typecheck and all five production workspace builds pass. Backend smoke and architecture audit pass. Production offline reload/Continue passes with no captured console errors; boot-to-HUD 3,232 ms, short desktop rAF sample median16.7/p9516.8 ms (179 intervals), not a physical-device benchmark. Main JS 1,988.36 KB / 525.56 KB gzip. Final label-only correction uses the existing venue translations. No cloud mutations or Phase 3 work.
