# Expanded Phase 1 development checkpoint

> Historical checkpoint. Current status/test counts and remaining gates are maintained in [Development Progress Report](DEVELOPMENT_PROGRESS_REPORT.md) and [QA](QA.md). Earlier unconfigured/provider-pending statements refer to their original date.

Status: playable Phase 1 extension implemented and local regression passed. No Phase 2, publishing or payments.

## Preserved foundation

pnpm/Turbo monorepo, optional Nest, Supabase Cloud, IndexedDB v1 and existing courier/food/rent/save gameplay remain. No database server installation. Auth/cloud save is reported working by the user; previous live anonymous checks returned Auth settings 200 and table reads 401. This session does not possess an authenticated player test session and does not claim two-account live RLS verification.

## Implemented extensions

- Main menu: account/login/register access before gameplay, guest signout/local play, Load Game with Continue/import/backup, responsive original dusk skyline with reduced-motion-aware transitions.
- Creation: adult name, clothing, skin tone and short/shoulder-length hair; background communication/driving XP. Initial wallet stays Rp500,000. Optional avatar field allows existing v1 saves without it.
- World: original compact park, Warung Pagi (24h recovery food), Toko Rukun, signs/palms, four scheduled pedestrians, quality-dependent shadows and original procedural surface textures on PBR materials. Existing district geometry and destinations preserved.
- Movement: default run preserves existing controls; Ctrl walking, Shift sprint, touch pace toggle. Low needs constrain speed; sprint consumes energy. Pause offers safe-street recovery; invalid building spawn positions recover automatically.
- Time: existing active-time 60-minute day preserved; calendar, shop hours, pedestrians active 06:00–21:00, day/night lighting, park rest time skip. No offline advancement. Courier receiving depot remains 24h to prevent trapped deliveries.
- Needs: eating/sleep/work/rest affect happiness; park restores energy; profile exposes all five needs.
- NUSA OS: bank, Job Board/history, labeled local map/player position, inventory/parcel, background skills/profile, calendar/opening schedule and settings. Job application and physical delivery remain world interactions.
- Bank: virtual savings derived from deposit/withdraw ledger entries. Transfers conserve wallet+savings, reject duplicates/invalid amounts/insufficient funds and persist with the existing atomic save. No interest, currency purchases or premium authority.
- Save/cloud: existing snapshot revision/conflict/recovery retained. Main-menu login cannot upload a fresh placeholder state. No automatic cloud schema change.

## Database review action

`supabase/migrations/202612270002_bank_integrity.sql` is prepared and tested in-memory, **not applied to cloud**. It adds bank-ledger validation constraints without rewriting/deleting existing rows. NOT VALID retains existing rows but checks new writes. Review against the configured project before manual application. Base cloud save continues to accept valid Phase 1 snapshots; until applied, bank-specific integrity is enforced by current clients, not by the cloud constraint. Existing owner/revision/wallet checks remain unchanged.

## Test evidence

- `pnpm test`: **42 tests passed**, including bank conservation/duplicates, old saves, schedules, needs, SQL bank rollback and existing sync/auth/RLS tests.
- `pnpm lint`, `pnpm typecheck`, root E2E TypeScript check and `pnpm build`: passed. Five workspaces build successfully.
- `pnpm test:production`: final offline reload/Continue and 3D traversal passed, no console errors. Latest timing in production-smoke.json.
- `pnpm test:e2e`: **6 passed (1.1 minutes)**: cloud-disabled save; pause/import/export/corrupt recovery; physical park/rest/sprint; menu/account/load/guest/appearance/bank/map/schedule/recovery; complete desktop courier/food/rent/camera/collision/reload; touch controls/settings/layout.
- Initial E2E failures corrected: backup navigation moved under Load Game; appearance selector test now uses its accessible combobox role. Desktop/mobile loops passed before and after corrections.
- `pnpm test:backend`: compiled health 200, no token 401, unconfigured Auth 503, unimplemented payments 404.
- `pnpm validate:architecture`: 104 imports, 223 source/config/output files; no issues or secret patterns detected. This is a pattern scan, not an exhaustive credential guarantee.
- Screenshots reviewed: [menu](screenshots/phase1-menu.png), [bank](screenshots/phase1-bank.png), [desktop](screenshots/desktop.png), [touch](screenshots/mobile.png), [production](screenshots/coffee-art-pass.png).

## Remaining limits

This remains a development vertical slice. Procedural textures, simple stylized anatomy/gait, static shopkeeper interaction and four lightweight scheduled pedestrians are not semi-photorealistic models, skeletal animation, crowds or a complete city simulation. No downloaded commercial assets. Character preview, production animation/texture packs and deeper job grading remain art/content work; job completion currently evaluates parcel/job state and records completed deliveries/wages.

No physical smartphone, Safari/Firefox or long-session thermal/memory test. Browser emulation is not handset certification. PBR/shadow bundles increase initial download; Low disables shadows. Node 22.12 emits the existing >=22.13 engine warning. Old clients must not edit extended saves. Ledger cap is 10,000; transactions fail safely at capacity rather than silently discarding history. History compaction/retention remains future work.

Run from repository root: `pnpm install --frozen-lockfile`, `pnpm dev`, open http://127.0.0.1:5173. Optional full stack: `pnpm dev:all`. E2E uses port 5174 and empty provider env to isolate tests from user credentials. Production output: apps/frontend/dist.
