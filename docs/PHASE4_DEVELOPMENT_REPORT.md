# Phase 4 — social, property, vehicles and district progression

2 January 2027. User postpones Vercel deployment and authorizes Phase 4. Existing uncommitted Vercel preparation is retained; no deployment, database mutation or Phase 5 work.

## Implemented gameplay

**Social and household.** The existing 30 fictional residents now have explicit adult ages. Meet a walking/socialising resident within three metres, spend time, give a paid gift or apologise. These actions share the existing daily conversation gate. Residents with the careful personality explicitly prefer friendship; others accept dating at bond 40. A partnership is optional and exclusive. Marriage requires meeting the partner, three dating days, bond 75, an owned home and Rp100,000 ceremony funds. Amicable separation is free. Optional adoption requires three married days, a maintained home, supplies and Rp150,000 preparation. Family time consumes one supply and one virtual hour, improves happiness and is daily-gated. There is no offline relationship decay or child penalty. Adult partner and child household models appear in the home; this is a small household simulation, not a full ageing/life-stage system.

**Property.** Buy the townhouse at Kos Teduh (5,-8) for Rp1,200,000 or the bay apartment (76,-3) for Rp3,000,000. Existing kos rental remains available. Enter a furnished, collision-bounded 3D interior with bed, sofa, table and cupboard. Household supplies cost Rp35,000 for seven; daily home rest consumes one supply and two condition, advances eight virtual hours and restores energy/hunger. Maintenance costs Rp25,000 when explicitly chosen. Exiting is free. Both properties share a reusable room layout; they are not advertised as unique final-art interiors. Property sale, mortgages and interior decoration are not implemented.

**Five vehicles.** Bicycle, scooter, motorcycle, car and van have distinct prices, top speeds, collision radii and fuel rates. Buy at Bengkel Karya (-22,10), approach the parked vehicle and mount it. W/S or joystick forward/backward controls throttle/reverse; A/D or joystick horizontal steers; Space brakes. Releasing throttle stops. Camera Q/E and manual look remain available. Dismount via F or the Life panel. Models move through the actual collision world; two-wheeler riders are visible in third person. Bicycles need no fuel; condition wears with distance. Workshop/dock service costs Rp15,000, tow to town Rp10,000 and inter-district shipping Rp15,000. Empty fuel never blocks dismounting or free position recovery. Physics is deliberately kinematic: no suspension, gears, damage/crash combat or AAA vehicle dynamics. Parked owned vehicles do not block walking.

**Teluk Ranting.** South Stop (22,5) provides a Rp25,000 ferry after three deliveries, reputation 15 or one completed business session. The bay is a separate traversable 3D area with road, crossing, pavement, cargo sheds, lamps, waterfront, pier and apartment entrance. Two bounded traffic vehicles patrol their lanes and stop near the player. Water outside the pier is blocked. The return at (70,-10) is free even with zero cash; safe recovery returns to that dock. Vehicles can be shipped to the current district. This is a compact second district, not six completed city districts or a full traffic AI system. Both districts are built in one scene with spatial separation; no streaming claim.

**Goals.** Optional wage, business, friendship, home, vehicle, exploration and household milestones derive from actual state without issuing/replaying rewards. No marriage, family or wealth outcome is mandatory.

## Persistence and architecture

`packages/shared/src/progression.ts` adds an optional v1 extension for properties, vehicles, relationship/family state, daily gates, region and revision. Position validation now supports town, bay and interior coordinates and checks region/ownership/driving consistency. Old saves without this extension remain valid. Old client builds must not write expanded saves; their earlier position/schema limits cannot represent the new districts.

`packages/game-core/src/progression.ts` contains atomic revision-checked actions and pure vehicle stepping. Purchases and costs use immutable, uniquely identified personal ledger entries. Failed commands do not debit funds or partially grant assets. Money remains integer; fuel/condition/distance are bounded simulation values. Free recovery, dismount and home exit remain possible even at the revision capacity limit. Business cash and its existing journal are untouched.

`Progression.tsx` supplies bilingual venue/phone/Life actions. `lifeWorld.ts` supplies original development-art props, vehicle/rider models, interiors and local traffic. The renderer calls core vehicle simulation with collision geometry. Dynamic meshes remain parented outside static batching. Parked transforms/visibility update only when necessary, and bay traffic updates only in that district. Menus pause driving and world time. Frontend/backend/shared workspace boundaries remain intact.

Supabase still stores whole validated snapshots through existing CAS/ownership rules; no per-frame cloud uploads or SQL migration. Offline state remains editable and is never premium/payment authority. Live authenticated cross-device Phase 4 saves have not been tested.

## Verification checkpoint

- Core/unit/integration: 108 tests pass, including 12 new Phase 4 cases; prior 7/30/90-day business simulations still pass.
- Five focused browser scenarios pass: desktop/touch driving and reload; physical bay exploration/property purchase/interior/home recovery; adult partnership reload; adoption/family activity reload.
- Full regression: 29/29 browser scenarios pass (5.5 minutes), covering old business/career/camera/touch/recovery/cloud-fixture flows and Phase 4. After the final HUD/sign orientation correction, all five affected Phase 4 scenarios pass again (1.0 minute).
- Final typecheck, lint and all five workspace production builds pass.
- Architecture audit: 229 imports checked, no findings; pattern scanning is not proof of absence of every possible secret. Backend smoke passes health, unauthenticated 401, unconfigured provider 503 and absent payments 404.
- Production offline reload/Continue passes (boot 3,591 ms; median/p95 frame interval 16.7/17.0 ms; no console errors). Final short performance sample: desktop High boot 1,380 ms, median/p95 16.7/17.0 ms, 0/360 intervals above 33.34 ms; mobile Low CPU4x boot 7,040 ms, median/p95 33.4/50.1 ms, 229/360 slow intervals. Both profiles save/reload successfully without runtime errors or horizontal overflow. Mobile is desktop CPU/touch emulation, not a physical handset. This fresh-game camera sample does not benchmark active harbour driving or long-session thermal behaviour. Stable mobile 30 FPS remains unverified. Main JS is 2,061.07 kB / 551.27 kB gzip.

The initial bay browser fixture incorrectly spawned inside the existing bus-stop collider and was recovered to town by the game. It now starts on the adjacent walkable lane. Review also found and fixed a possible escape lock at the maximum progression revision, and vehicle shipping now parks outside the traffic lane. No prior gameplay feature was removed.

Final visual review corrected mirrored harbour/interior signs and stale town HUD instructions outside town. Screenshot evidence: [desktop driving](screenshots/phase4-driving-desktop.png), [touch driving](screenshots/phase4-driving-mobile.png), [harbour](screenshots/phase4-harbor.png), [home](screenshots/phase4-home.png), [family](screenshots/phase4-family.png). Images use funded test fixtures for access; those balances are not new-game starting funds.

## How to play

Run `pnpm dev`, continue the existing save, and open **Kehidupan / Life** on the toolbar or **Kehidupan & perjalanan / Life & travel** in the phone. Transactions require the described physical location; being in the menu does not bypass proximity. Start with a bicycle at the workshop, or meet evening residents near Balai Warga. Save before trying longer trips. For vehicle fuel/condition recovery, dismount first; towing and services are explicit paid actions. The Life panel always exposes free position recovery.

## Remaining quality/release gates

Development art and simple seated/family models are not premium semi-photorealistic production art. Physical-phone comfort/performance, thermal/long-session testing, Safari/Firefox and authenticated two-account/cloud tests remain pending. Existing Node 22.12 versus >=22.13 warning and large Babylon bundle remain. Finite ledger/revision capacities are retained without silent history truncation. The next phase is Phase 5 art, animation, accessibility and performance polish, only after user review; deployment remains postponed.
