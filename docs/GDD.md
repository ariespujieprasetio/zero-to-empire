Phase 4 implementation, 2 January 2027: optional progression schema now covers adult relationships/households, two properties with enterable interiors, five drivable vehicle types, a compact harbour district and derived milestones. Core actions remain atomic and revision-checked; existing economy and saves are preserved. See docs/PHASE4_DEVELOPMENT_REPORT.md for scope, evidence and limits. Deployment remains postponed; no Phase 5 work.

Keyboard comfort update, 1 January 2027: third-person auto-follow, Q/E camera rotation, F interaction and saved follow preference. Drag/touch/mouse-lock preserved; reduced motion disables auto-follow. See docs/CONTROLS_REVIEW.md. No Phase 4 work.

Phase 3 gameplay: coffee recipes, minimarket scanning/change and laundry machine waiting use different persisted task sequences. Stock and startup/lease/equipment costs must be paid before sales. Demand reacts to prices, satisfaction, campaigns and weekly competition. Condition declines with use. Staff adds capacity; manager work unlocks after owner experience and requires explicit time-consuming evaluation. Poor decisions can exhaust cash; cancel work, return to careers and recapitalize. No unattended/offline profit.

Current scope, 1 January 2027: user explicitly authorizes Phase 3 business/economy. See docs/PHASE3_CHECKLIST.md and docs/PHASE3_DEVELOPMENT_REPORT.md. Earlier no-Phase-3 statements below are historical. Preserve prior gameplay and v1 saves; no Phase 4, deployment or cloud mutation. Business funds must reconcile through balanced journals and paired wallet/equity transfers.

Low graphics now uses simplified diffuse lighting with existing colors/textures. Medium and High retain PBR. Scene geometry and playable interactions remain equivalent after static batching. No economy/progression/save changes. Measured limitations: MOBILE_OPTIMIZATION_REPORT.md.

Phase 2 consolidation (31 December): four workplace interviews now test profession-specific choices with feedback. Courier routine unlocks after six deliveries and consumes one accepted contract at Kedai Sela: two virtual hours, 18 energy plus natural decay, 2/3 eligible wage, energy >=30/hunger >=15 at start. Residents commute via block-end crossings; friendship advice unlocks at 10 bond, with one rewarded conversation per resident/day. Listen +5, interrupt -2, encourage +7 for friendly personalities/+3 otherwise, career advice +2. See PHASE2_COMPLETION_REPORT.md.

Skill integration (30 December): all eight skills have activity-derived XP and levels (20 XP per level). Good career mastery and library/workshop training supply skills with their existing diminishing returns. Specialist qualification requires 12 job mastery (courier: six deliveries) and 20 XP in both job-specific skills. Qualified wages add 10% of base pay before performance scaling. Entry access, mastery ranks and routine-work requirements remain unchanged. Qualification uses pre-payout progress; newly earned thresholds apply to the next shift. See PHASE2_SKILLS_REPORT.md for exact mappings.

# Zero to Empire — design contract

## Living district increment

See [district report](PHASE2_DISTRICT_REPORT.md) for the 15 locations, 30 scheduled residents, bounded render population, service costs/time, daily limits, basic friendship choices, event windows and weather. Transit is paid fast travel, not drivable vehicles. Finance/technical training is persisted but broader skill unlocks are pending. Original courier and career loops remain unchanged.

## Phase 2 careers checkpoint

Four venue-bound professions extend the courier: barista recipes at coffee, warehouse sorting at depot, sales recommendations at store, cashier change at warung. Interview precedes employment; one regular profession at a time. An active courier contract blocks starting a shift, and an active shift blocks a new courier contract. Three manual tasks each advance 20 virtual minutes and cost 3 energy plus natural decay. Wrong answers reduce wages. Two poor shifts terminate employment; reapplication remains possible. At 6 mastery trained routine work unlocks: 2 virtual hours, 18 energy plus decay, 2/3 performance. Mastery has diminishing gains after 12; rank caps at 3 and adds 20% wage per rank. Jobs resume from saved steps; no offline completion. This is a careers increment, not full Phase 2 completion.

## Current review, 29 December 2026

Local Phase 1 gameplay is verified; development art and simple pedestrian routes are not final premium assets or complete NPC AI. Supabase env is configured and the user reports login/save success; live two-account and Storage verification remains pending. See [current report](DEVELOPMENT_PROGRESS_REPORT.md). Older setup-status statements below are historical. No scope expansion.

## Phase 1 recovery behavior

A signed-in player may load cloud progress directly from the main menu without creating a character. The UI explains local replacement/backup and keeps automatic sync opt-in. Local backup recovery must survive immediate reload. Save/import/cloud operations keep gameplay paused until completion. See PHASE1_RELIABILITY.md.


## Expanded Phase 1 design

The latest approved attachment adds account/guest/load entry points, virtual savings, appearance choices, basic shop hours and four scheduled pedestrians to Phase 1. It does not authorize expanded careers/businesses. Background grants 15 communication XP (local) or 15 driving XP (traveler). Wallet starts at Rp500,000; savings start at zero. Bank transfer entries conserve total virtual funds. Park rest skips 30 virtual minutes and restores energy/happiness. Coffee opens 06:00-22:00; store 07:00-21:00; warung/kos/depot stay available 24h. See PHASE1_DEVELOPMENT_REPORT.md; earlier scope descriptions below are historical where superseded.


Post-architecture validation: [report](ARCHITECTURE_VALIDATION.md). Scope/balance remain Phase 1. Conflict choices preserve latest local progress; absent remote snapshots offer local recovery. Account switching stops prior synchronization. Real Supabase setup remains pending.

## Approved architecture amendment — 27 December 2026

The existing vertical-slice gameplay, art and balance are preserved in a pnpm/Turbo monorepo. Frontend is apps/frontend; NestJS foundation is apps/backend; schema, simulation and Supabase integration live in shared/game-core/database packages. This amendment supersedes the earlier blanket backend deferral for this foundation only. It does not authorize Phase 2, payments, multiplayer, analytics or new gameplay.

Players can remain local and play single-player without accounts/backend. IndexedDB v1 saves remain readable. Optional Supabase Auth enables deliberate cloud connection; snapshot synchronization uses revisions and stable operation IDs, never merged cash/items. Conflicts present local/cloud choices and preserve recovery copies. No per-frame upload or offline income. After one successful production load/cache installation, static assets can load offline. Supabase Cloud is the remote database; no local database server requirement. See ARCHITECTURE.md and SUPABASE_SETUP.md for implementation and configuration status.

The complete product specification is maintained verbatim in [the master document](../Zero_to_Empire_Master_Prompt_Codex.md). Every section of that document remains authoritative; this document scopes its implementation, not a replacement or relaxation of its requirements.

## Phase 0–1 slice

Adult newcomer, Rp500,000, Nusantara City / Kampung Residence. Explore a compact tropical street on foot. Meet Laras at Kedai Sela, accept a courier contract, collect its parcel, walk to Depot Ranting, deliver for Rp65,000 exactly once. Return for another contract. Food costs Rp18,000, restores 35 fullness and 5 health when consumed. Kos costs Rp150,000 for seven virtual days; sleeping advances eight virtual hours and restores energy. All prices are fictional balancing, not Indonesian market claims.

One virtual day = 3,600 active real seconds. Start at 08:00. Menus, background tabs and offline time do not advance simulation. Courier has no deadline or entry fee, allowing financial recovery. No recurring rent debit, offline penalty, permanent death, payment, mandatory network account or telemetry.

Character choice: name, clothing color, adult background. Local grants reputation; newcomer grants one meal. Neither locks a career. Phase 1 inventory is food plus the parcel encoded in contract state. Tutorial can be skipped; objectives remain contextual. First/third person, remappable forward key, WASD, drag/mouse camera, E, C, Tab, Esc and touch joystick are included.

## Full product requirements carried forward

- Life/career/business RPG, Indonesia default and English alternate, desktop and landscape smartphone. Premium semi-photorealistic PBR is the eventual visual target; this slice is explicitly development art.
- Modular districts: Old Town first; CBD, university, industrial, elite and bay expansions later. Adult NPC identities, schedules, branching dialogue, optional consensual non-explicit relationships and families.
- Health, energy, hunger, happiness, reputation; balanced needs and recovery. Deterministic time, weather, day/night, calendar, event intervals, no offline income.
- Five MVP jobs: courier, barista, warehouse, sales assistant, cashier. Skill requirements, interviews, schedules, promotions, performance, resignation, dismissal; unique minigames and later qualified automation.
- Eight skills and diminishing returns; skills unlock opportunities. Coffee shop reference implementation before minimarket and laundry. Capacity/stock constrained demand, price sensitivity, staffing, costs, suppliers, customer satisfaction, seeded bounded risk events.
- Safe integer money, immutable identified ledger, atomic/idempotent transactions. Personal/business funds separated; accounting and actual reports distinguished from projections. Stock cannot emerge without source.
- Kos before properties; enterable/drivable vehicles, transport costs, districts and relationships introduced by roadmap.
- Original NUSA OS; functional apps only. Accessible menus, localization, settings, responsive touch, pointer-lock release, no gameplay input behind menus.
- Strict typed modular domain/render/UI/persistence boundaries; versioned validated atomic IndexedDB slots, backup/import/export; no secrets. Test/lint/build gates each phase. Document licenses and development placeholders.
- Multiplayer, backend features beyond the approved foundation, telemetry, payments, publishing and monetization require later justification/approval. No real-money conversion or pay-to-win. Commercial assets must have verifiable rights.

See ROADMAP for phase gates. Features above that extend beyond the slice are requirements for future work, not claims of delivery.
