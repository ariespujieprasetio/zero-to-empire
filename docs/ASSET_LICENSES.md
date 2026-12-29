# Asset and dependency register

## Living district assets

New exterior service buildings/signs, procedural rain lines and reused resident pool are original generated geometry; no downloaded assets, fonts or music. Development art only. New district screenshots capture actual runtime.

## Phase 2 careers

No external assets, music, fonts or dependencies added. Workplace task UI/text is original; screenshots phase2-*.png capture the actual game. Existing procedural character/environment art remains development quality.

## Review, 29 December 2026

No new third-party assets added. New review screenshots are captures of the existing original procedural game. Character capsules, box architecture, generated textures, simple gait and lamp pools remain development art; premium semi-photorealism is not claimed.

Phase 1 extension: original procedural 64x64 material textures, capsule avatars/pedestrians, palms/park, new fictional Warung Pagi/Toko Rukun/Taman Sore signage and CSS dusk skyline. No external image/model/audio download. PBR and quality-scaled shadows added; all anatomy, textures and gait remain development assets to replace/polish for a semi-photorealistic release.


| Material                                                     | Origin                                | License/status                                               |
| ------------------------------------------------------------ | ------------------------------------- | ------------------------------------------------------------ |
| Buildings, adult avatars, street, trees, props, palette, HUD | Authored procedurally in this project | Original project source; development art, no external assets |
| Nusantara City, Kedai Sela, Kos Teduh, Depot Ranting, Laras  | Original fictional content            | Project-authored                                             |
| Fonts                                                        | Local Segoe UI / system sans-serif    | Browser/OS supplied, not redistributed                       |
| Music, voice, textures, GLB                                  | None                                  | Not included                                                 |
| Babylon.js core                                              | npm @babylonjs/core                   | Apache-2.0; retain installed LICENSE/NOTICE on distribution  |
| React / React DOM                                            | npm                                   | MIT                                                          |
| Zod, Vite, Vitest, TypeScript ESLint, ESLint, Prettier       | npm                                   | MIT (verify packaged notices for transitive distribution)    |
| TypeScript, Playwright                                       | npm                                   | Apache-2.0                                                   |

New architecture dependencies: pnpm/Turborepo, NestJS, Supabase JS use MIT; PGlite and fake-indexeddb use Apache-2.0. PGlite/fake-indexeddb are test-only and are not shipped in the frontend build. No visual assets were removed/replaced by the monorepo migration.

Exact resolved packages and integrity identifiers are in pnpm-lock.yaml. The old npm lock is archived in docs/legacy-package-lock.json. See dependency-licenses.json for installed package metadata inventory, regenerated with `node scripts/licenses.mjs` from the pnpm virtual store. This inventory does not replace packaged license texts. No commercial asset packs fetched. Placeholder status: all procedural architecture/characters are Phase 1 art, not production-quality model/animation claims. No external runtime CDN requests; configured Supabase services are the only optional cloud integration.
