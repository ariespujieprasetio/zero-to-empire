# Vercel test deployment

The user authorizes a test deployment. This does not start Phase 4 or certify a production release. Only the frontend and its shared dependencies are built. NestJS is optional and is not deployed by this configuration. No cloud database migrations are needed.

## Import from GitHub

Commit/push this configuration, then in Vercel choose **Add New → Project**, import `ariespujieprasetio/zero-to-empire`.

| Setting | Value |
| --- | --- |
| Root Directory | Repository root (`.`); do not select `apps/frontend` |
| Framework | Vite |
| Node.js | 22.x (platform-maintained current patch) |
| Install Command | `pnpm install --frozen-lockfile` |
| Build Command | `pnpm exec turbo run build --filter=@zte/frontend...` |
| Output Directory | `apps/frontend/dist` |

Commands/output/routing are versioned in root `vercel.json`. The filter builds frontend dependencies first and excludes NestJS. Enable Corepack in the Vercel project with `ENABLE_EXPERIMENTAL_COREPACK=1` to use the `packageManager` pin (`pnpm@10.34.1`). Local Corepack 0.29.4 failed with outdated signing-key metadata; local verification uses the installed pnpm 10.34.1. Do not disable integrity verification; update Corepack if that error occurs on a build machine.

Set these project environment variables for the deployment environment before building:

- `VITE_SUPABASE_URL`: copy the existing value from `apps/frontend/.env`.
- `VITE_SUPABASE_PUBLISHABLE_KEY`: copy the existing publishable key from that file.
- `ENABLE_EXPERIMENTAL_COREPACK`: `1`.

Use the `VITE_` names, not `NEXT_PUBLIC_`. Do not add service-role keys/passwords. The publishable configuration is intentionally compiled into the browser; authorization remains enforced by Supabase RLS. `.env` files remain ignored and `.vercelignore` excludes them from CLI uploads. Changing Vite variables requires a new deployment.

## Supabase after the URL exists

In Authentication → URL Configuration set Site URL to the chosen stable HTTPS game URL, and add that exact URL to Redirect URLs. Keep the local development URL if still needed. Avoid using an arbitrary temporary preview as the permanent Site URL. Current signup uses Supabase's default confirmation redirect, so Site URL matters. Existing password login itself does not require an OAuth callback route.

Local IndexedDB saves belong to the original browser origin: localhost progress does not automatically appear on Vercel. Use the existing export/import controls, or explicitly load an authenticated cloud save. Do not create a fresh cloud save over progress you intended to load.

## Verification on the deployed URL

Check game startup, keyboard/touch controls, F interaction, business tasks, manual save/reload, account login and explicit cloud load/save. Check an unknown app path returns the SPA, hashed assets are served as assets, and `/sw.js` is JavaScript with revalidation headers. Close other game tabs when validating a new offline-cache version; an older service worker may remain active until existing tabs close. Offline support requires a successful initial online load and service-worker installation.

The local build/smoke tests do not verify Vercel CDN rules, production Auth redirects or live account isolation. Those remain pending until a real deployment exists.

## Access/status

Vercel CLI is installed but `vercel whoami` reports logged out. No remote project was created and no files uploaded. To let the assistant deploy from this workspace, run `vercel login` in your terminal and complete browser authentication, then continue here. Do not paste a token/password into chat. Alternatively use the GitHub import above.

Local verification: the configured filtered build command succeeds for all four frontend/shared workspaces (Turbo cache hits from the previously tested production build). Configuration JSON parses, `index.html` and `sw.js` exist in the output, and `git diff --check` passes. Hosted routing/headers/auth remain unverified until deployment.

References: [Vercel Vite](https://vercel.com/docs/frameworks/frontend/vite), [build settings/Corepack](https://vercel.com/docs/builds/configure-a-build), [Supabase redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls).
