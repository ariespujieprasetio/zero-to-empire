# Cloud validation checkpoint — 29 December 2026

> User supplied live SQL screenshots after this report: all seven structural checks passed and four expected policies were listed. Storage expressions were partly clipped, so this is structural evidence, not full authenticated owner-isolation verification. Phase 2 local development is explicitly authorized without waiting on cross-device tests.

This follows the quality review; no Phase 2 gameplay or cloud mutation was performed.

## Verified now

- Owner confirms `202612270002_bank_integrity.sql` has been applied. This is owner-reported deployment, not independent schema inspection. Do not rerun the non-idempotent migration merely to check it.
- `pnpm validate:supabase` ran against the configured project: public Auth HTTP 200; anonymous reads on game_saves, save_versions and save_operations HTTP 401 with permission-denied code. Only GET requests, zero returned save rows, no account creation/login/RPC/upload.
- The command reads existing frontend environment configuration, accepts only the existing public-config contract, suppresses raw fetch errors/response contents and writes a redacted report to `docs/supabase-public-checks.json`.
- Database tests: 11 pass, including running the actual readiness SQL after both migrations and verifying it detects a missing bank constraint. SQL tests run in memory; they do not inspect the cloud project.

## Owner action: schema inspection

Open [phase1_readiness.sql](../supabase/checks/phase1_readiness.sql), copy its contents into the project's Supabase SQL Editor and run. It only reads schema/bucket/policy metadata, not player progress. No migration, deletion or save write occurs.

The first SELECT returns seven checks: three tables, two bank constraints, commit RPC and private recovery bucket. Each should have `passed = true`. `historical_rows_validated = false` is expected for the additive NOT VALID bank constraints: new writes are checked, old rows have not been certified. Do not validate/rewrite old saves as part of this inspection.

The second SELECT lists policy expressions and roles. Inspect its separate result (run that SELECT alone if the editor displays only the last result). Expected game policies: owner SELECT on game_saves/save_versions, no client policy on save_operations. Expected recovery policies: owner-folder SELECT/INSERT, no permissive UPDATE/DELETE/public read. Storage may legitimately have policies for unrelated buckets; review whether they also apply to save-recovery. Extra permissive policies can undermine ownership even when all seven structural checks pass.

Share the result tables or screenshots for review. Do not include tokens, passwords, service-role keys or player snapshots. Passing these metadata checks does not prove that the RPC body/policy expressions exactly match the migration or replace authenticated behavioral testing.

## Remaining authenticated/device matrix

Use disposable accounts and fresh browser profiles on the same staging project; do not overwrite an existing player's cloud save. Explicitly creating test progress and connecting sync writes to those test accounts.

| Check | Expected result / evidence |
| --- | --- |
| Account A save, reload and cloud load on a second device/profile | Same revision/progress; local replacement preserves backup; load alone does not upload. |
| Account B authentication | No Account A save or recovery object visible. A valid B token requesting A's known row/path must return empty/denied, not just a hidden UI button. |
| Direct writes / forged ownership | Authenticated direct table writes denied; commit owns data by verified identity. Test only disposable data through a controlled harness. |
| A on two devices, each with unsynced changes | Revision conflict; explicit choice and preserved alternate recovery; balances/items are not merged. |
| Retry after interrupted response | Same operation ID yields one receipt/revision/reward, not duplicate progress. Local automated tests cover this; live network behavior still pending. |
| Recovery archive | Private owner-prefixed JSON can be uploaded/read by owner; B and anonymous requests denied. |
| Signout/account switch/session expiry | Old session cannot install or upload into a different account; local gameplay/save remains usable. |
| Physical phone and offline resume | Record device/browser, sustained frame behavior, input/layout and reload/save recovery. Desktop emulation is insufficient evidence. |

The agent has no authorized test-account sessions or physical handset in this workspace. No passwords are requested in chat. These rows remain pending rather than being marked passed from fixture coverage. Next phase stays unimplemented at this checkpoint.

## Follow-up test results

50 unit/integration tests pass (including 11 database tests); lint, typecheck, production build and architecture audit pass. Public cloud checks: 4/4 pass. Browser gameplay source was not changed; the prior 7/7 browser run remains the latest browser evidence and was not rerun for these diagnostic tools. Node/chunk warnings remain as documented.
