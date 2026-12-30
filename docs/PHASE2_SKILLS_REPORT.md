# Phase 2 skills and career integration — 30 December 2026

Scope: continue the existing Phase 2 district/careers checkpoint. No Phase 3 or cloud migration.

## Implemented

- Eight skills, XP/level and activity sources in the ID/EN phone profile.
- Skill requirements and locked/unlocked specialist status at workplaces and job board. Courier requirements appear in the profile.
- Existing rank, mastery, routine unlock, starter jobs and base wages retained. Specialization adds 10 percentage points of base wage, scaled by actual performance. Example: qualified rank-2 sales routine earns 55,000 = 55,000 × 150% × 2/3.
- Qualification needs 12 mastery in that profession and 20 XP in both skills. Courier needs six completed deliveries plus both skill thresholds. Checked before payment; crossing a threshold affects the next payout.
- Integer percentage wage calculation; original ledger transaction IDs and atomic failure boundary remain authoritative.

| Skill | Persisted activity contribution |
| --- | --- |
| Leadership | Floor of total good career mastery / 2 |
| Communication | Local background 15 + deliveries × 2 + barista + sales mastery |
| Negotiation | Sales mastery × 2 |
| Financial management | Library finance training + cashier mastery × 2 |
| Technical | Workshop training + warehouse mastery × 2 + barista mastery |
| Marketing | Sales mastery × 2 + barista mastery |
| Driving | Traveler background 15 + existing courier XP |
| Entrepreneurship | Floor of finance training / 2 + minimum(sales, cashier mastery) × 2 |

Each level is 20 XP. Career mastery gains drop after 12; training gains drop after 50; existing courier XP gains diminish. Skills are projections of awarded progression, so menus/reloads cannot farm awards. No separately stored balances or save migration are needed; old progress is immediately credited. Failed shifts grant no mastery. Offline local progress is not anti-cheat or premium entitlement authority.

| Profession | Specialist skills |
| --- | --- |
| Barista | Communication + technical |
| Warehouse | Technical + leadership |
| Sales | Negotiation + marketing |
| Cashier | Financial management + entrepreneurship |
| Courier | Driving + communication |

## Verification

All required local checks passed:

| Check | Result |
| --- | --- |
| `pnpm lint`, `pnpm typecheck` | Pass, including root browser tests |
| `pnpm test` | 71 pass: core 42, frontend 15, database 11, backend 3; unchanged database/backend tests reused from Turbo cache |
| `pnpm test:e2e` | 16/16 pass, 3.6 minutes, desktop and touch viewport |
| `pnpm build` | Five workspaces pass; frontend 758 modules, main JS 2,007.74 KB / 532.24 KB gzip |
| `pnpm test:backend` | Health, missing-token 401, unconfigured-auth 503 and absent-payment 404 pass |
| `pnpm validate:architecture` | 150 imports and 264 files scanned, no findings; pattern scanning is not an exhaustive secret audit |
| `pnpm test:production` | Offline reload/Continue pass, no console errors; desktop boot-to-HUD 2,423 ms, 179 rAF samples median 16.7 ms / p95 16.8 ms |

New domain tests cover legacy saves, deterministic projections, training unlock/daily replay denial, joint skill/experience requirements, performance-scaled pay, diminishing mastery gains, failed work and duplicate courier/shift claims. Browser tests exercise actual routine work, payout, IndexedDB reload and eight-skill profile in desktop/touch viewports with isolated fixture saves. No page errors or horizontal overflow in the new scenarios. Existing career, courier, district, recovery and mocked cloud scenarios pass. Initial sandbox worker EPERM was resolved through reviewed execution; no application assertion failures remained.

Screenshots: [desktop profile](screenshots/phase2-skills-desktop.png), [touch profile](screenshots/phase2-skills-mobile.png). Both were visually inspected; the long profile uses the existing scrolling modal. Production evidence: [raw smoke results](production-smoke.json), sampled 30 December 2026. This short desktop sample does not establish physical-phone performance; prior CPU-throttled mobile results remain historical.

## Limitations and next work

Driving XP retains the walking courier progression; drivable vehicles are not implemented. Specialist status is an additional wage qualification, not a new job or rewritten promotion ladder. Interviews remain shared/simple, NPC dialogue/navigation is basic, production art is unfinished, physical-phone/thermal/long-session and live two-account/device Supabase behavioral validation remain pending. Existing large-bundle warning and Node 22.12 versus required >=22.13 remain known environment issues. No credential or cloud configuration change is necessary for this increment.

Run `pnpm dev`, enter/continue a game, open Ponsel > Profil pemain. Work at the physical venue, or train at the library/workshop, to advance relevant skills. Use `pnpm dev:backend` only when testing optional backend features.
