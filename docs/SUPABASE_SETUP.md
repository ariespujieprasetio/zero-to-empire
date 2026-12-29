# Supabase Cloud setup and migration review

> Follow-up cloud checkpoint: owner confirms bank migration applied; live public Auth and anonymous-denial checks pass. Authenticated isolation/Storage/two-device verification remains pending. See [Cloud Validation Checkpoint](CLOUD_VALIDATION_CHECKPOINT.md) for the read-only SQL and next actions. Earlier deployment-unknown statements below describe the prior review.

## Current verification boundary, 29 December 2026

Existing local env is configured; do not replace it with example credentials. User reports base migration, email confirmation/login and cloud save working. Confirm additional bank-integrity migration deployment after review, then verify disposable-account ownership isolation, private Storage recovery, session expiry and two-device conflicts. Automated SQL/SDK fixtures do not prove live configuration. No cloud changes were made during this review.

Bank extension: review 202612270002_bank_integrity.sql before manual application. It adds NOT VALID constraints that check new snapshots without rewriting historical rows. In-memory SQL tests pass; this migration has NOT been applied to the cloud by the assistant. Base migration need not be rerun. Current clients validate virtual savings; server bank-specific constraints require this additive migration.


## Supabase activation update

User reports manual migration applied; screenshot shows game_saves, save_versions and save_operations. Real app env files now contain user-provided project URL/publishable key (values not recorded here). Read-only live checks: Auth settings HTTP 200, email enabled, signup enabled, email confirmation required; anonymous reads of all three tables return HTTP 401 / PostgreSQL 42501. This confirms connectivity and anonymous read denial, not authenticated owner isolation or full schema correctness. Authenticated save/RPC, two-account conflicts and private Storage remain pending. No cloud data was changed by these checks. Earlier unconfigured/migration-pending statements below describe the prior validation checkpoint.


Historical initial status (superseded): integration code and SQL were prepared before real project configuration. Current owner-reported migrations and live public checks are recorded above. Realtime is intentionally deferred. Local gameplay works without a project or backend.

1. Use your own Supabase Cloud project. Obtain Project URL (`https://<project-ref>.supabase.co`) and the **publishable** key (`sb_publishable_…`). Do not share a secret/service-role key or database password with the frontend. Legacy anon JWT keys are intentionally not accepted by this foundation.
2. Copy `apps/frontend/.env.example` to `.env` in that same directory and fill its two public values. Backend's optional `.env` uses SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY; no elevated key needed for the current account route. Restart dev/build after changes. Never commit .env.
3. Review `supabase/migrations/202612260001_hybrid_saves.sql` against existing project tables/policies, test in a **separate Supabase staging project**, and back up any existing data before applying. It adds tables/functions/policies and one private bucket; no DROP/TRUNCATE/DELETE of existing application data. No CLI reset/push command is executed by this repository.
4. In Supabase Auth configure email/password, email confirmation, approved Site URL and redirect URLs for local/production origins. Create test accounts under your control. Sign in through Pause → Account & cloud save after starting/continuing the game. Click Connect explicitly. A Supabase account does not automatically authorize uploading a local player's data.
5. Test two accounts and two browser profiles: own-row access; other-owner SELECT empty; direct writes denied; anonymous RPC denied; same operation retry; stale revision conflict; local/cloud choice; private Storage path isolation; expiry/signout; offline resume. PGlite tests cover SQL behavior with fixture Auth/Storage schemas, not actual Supabase infrastructure.
6. Check the private `save-recovery` bucket is not pre-existing with permissive policies. Migration deliberately leaves an existing bucket unchanged; review its visibility, size/MIME settings and all existing policies before enabling uploads. Keep bucket private, 2 MB maximum, JSON only, append-only owner prefixes. Verify these project-level settings in staging.

Sync: current slot `main`, 60-second interval and coalesced important local-save events (5 seconds). No render-loop requests, no Realtime subscription. Auth tokens are managed by the SDK, not game saves. Login remains optional. Web Locks coordinates cloud sync across tabs on a device; it requires a secure context (localhost/HTTPS). Missing support disables safe sync while local play remains available.

Cloud writes use authenticated SECURITY DEFINER RPC with auth.uid() ownership, fixed empty search_path, no arbitrary user-id argument, per-owner/slot transactional lock, expected revision, immutable historical snapshots and permanent operation-id receipts. Only owner SELECT is granted on save/history tables; no direct write access. Snapshots replace whole progress; never sum money or union inventory. This protects consistency and ownership, **not anti-cheat**: offline saves are player-editable and cannot confer premium entitlements.

Conflict resolution preserves the displaced local snapshot in IndexedDB `cloud-recovery` (also `backup` on cloud selection); cloud versions remain in save_versions. Choosing local preserves the remote snapshot locally and writes a new remote revision. Recovery can be restored from the cloud panel. Manual Storage archive writes a new unique private JSON object. Version-history management UI and retention/quota operations are future hardening, not implemented claims. Review storage quotas and retention before enabling a public service.

Database types are maintained against the SQL file, not claimed generated from a live database. After applying to staging, regenerate/compare types using the official Supabase CLI and test interoperability. No local database server is needed.

Sources consulted: [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [getUser authentication](https://supabase.com/docs/reference/javascript/auth-getuser), [Turborepo repository structure](https://turborepo.com/docs/crafting-your-repository/structuring-a-repository).
