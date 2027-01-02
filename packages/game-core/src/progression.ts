import {
  validateSave,
  type GameState,
  type Progression,
  type HomeKind,
  type VehicleKind,
} from "@zte/shared";
import { advance, transact } from "./index.js";
import { RESIDENTS, residentAt, districtState } from "./district.js";
export {
  homeKinds,
  vehicleKinds,
  type HomeKind,
  type VehicleKind,
} from "@zte/shared";
export const HOMES = {
  townhouse: { x: 5, z: -8, price: 1200000, region: "town" },
  apartment: { x: 76, z: -3, price: 3000000, region: "harbor" },
} as const;
export const VEHICLES = {
  bicycle: { price: 60000, speed: 4.5, fuel: 0, radius: 0.4 },
  scooter: { price: 350000, speed: 6, fuel: 0.06, radius: 0.45 },
  motorcycle: { price: 750000, speed: 8, fuel: 0.08, radius: 0.5 },
  car: { price: 2500000, speed: 9, fuel: 0.12, radius: 0.85 },
  van: { price: 3500000, speed: 7, fuel: 0.16, radius: 0.9 },
} as const;
export function progression(s: GameState): Progression {
  return (
    s.progression ?? {
      revision: 0,
      region: "town",
      interior: null,
      visitedHarbor: false,
      homes: {},
      vehicles: {},
      driving: null,
      partner: null,
      child: false,
      familyDay: -1,
      socialDays: {},
    }
  );
}
export const isDriving = (s: GameState) => !!s.progression?.driving;
export function regionBounds(s: GameState) {
  const region = s.progression?.region ?? "town";
  return region === "town"
    ? { minX: -27, maxX: 27, minZ: -27, maxZ: 27 }
    : region === "harbor"
      ? { minX: 43, maxX: 97, minZ: -27, maxZ: 27 }
      : { minX: 135, maxX: 145, minZ: -5, maxZ: 5 };
}
export const nearPoint = (s: GameState, x: number, z: number, radius = 2.8) =>
  Math.hypot(s.position.x - x, s.position.z - z) <= radius;
const occupied = (s: GameState) =>
  !!s.careers?.active ||
  Object.values(s.businesses ?? {}).some((b) => b.active);
export function nearbySocial(s: GameState) {
  if (progression(s).region !== "town") return [];
  return RESIDENTS.filter((_, i) => {
    const n = residentAt(s.seconds, i);
    return n.active && nearPoint(s, n.x, n.z, 3);
  });
}
export function milestones(s: GameState) {
  const p = progression(s);
  return {
    firstWage: s.deliveries > 0 || !!s.careers?.last,
    entrepreneur: Object.values(s.businesses ?? {}).some(
      (b) => b.completed > 0,
    ),
    friend: Object.values(s.district?.bonds ?? {}).some((b) => b >= 20),
    home: Object.keys(p.homes).length > 0,
    transport: Object.keys(p.vehicles).length > 0,
    explorer: p.visitedHarbor,
    household: p.child || !!p.partner?.married,
  };
}
export type ProgressAction =
  | { type: "buyHome" | "enterHome"; home: HomeKind }
  | {
      type:
        | "exitHome"
        | "maintainHome"
        | "supplies"
        | "homeRest"
        | "family"
        | "adopt"
        | "separate"
        | "marry"
        | "travel"
        | "dismount"
        | "recover";
    }
  | {
      type: "buyVehicle" | "mount" | "service" | "tow" | "ship";
      vehicle: VehicleKind;
    }
  | {
      type: "social";
      id: string;
      choice: "time" | "gift" | "apologize" | "date";
    };
export function progressionCommand(
  state: GameState,
  revision: number,
  action: ProgressAction,
): boolean {
  try {
    const s = structuredClone(state),
      p = progression(s),
      day = Math.floor(s.seconds / 3600);
    const escape =
      ["recover", "dismount", "exitHome"].includes(action.type) ||
      (action.type === "travel" && p.region === "harbor");
    if (p.revision !== revision || (revision >= 100000 && !escape))
      return false;
    s.progression = p;
    const require: (ok: unknown) => asserts ok = (ok) => {
      if (!ok) throw new Error("Progress requirements not met");
    };
    const pay = (amount: number, reason: string) =>
      require(transact(s, `life-${revision + 1}`, -amount, `life:${reason}`));
    const activeHome = () => {
      require(p.interior);
      const home = p.interior ? p.homes[p.interior] : null;
      require(home);
      return home!;
    };
    require(!occupied(s) || action.type === "recover");
    require(!p.driving || ["dismount", "recover"].includes(action.type));
    switch (action.type) {
      case "buyHome": {
        const h = HOMES[action.home];
        require(
          !p.homes[action.home] &&
            p.region === h.region &&
            nearPoint(s, h.x, h.z),
        );
        pay(h.price, `home-${action.home}`);
        p.homes[action.home] = {
          condition: 100,
          supplies: 0,
          lastRest: -1,
          lastCare: -1,
        };
        break;
      }
      case "enterHome": {
        const h = HOMES[action.home];
        require(
          p.homes[action.home] &&
            p.region === h.region &&
            nearPoint(s, h.x, h.z),
        );
        p.region = "home";
        p.interior = action.home;
        s.position = { x: 140, z: -3 };
        break;
      }
      case "exitHome": {
        require(p.interior);
        const h = HOMES[p.interior!];
        p.region = h.region;
        p.interior = null;
        s.position = { x: h.x - 1.8, z: h.z };
        break;
      }
      case "maintainHome": {
        const h = activeHome();
        require(h.condition < 100);
        pay(25000, "maintenance");
        h.condition = 100;
        break;
      }
      case "supplies": {
        const h = activeHome();
        require(h.supplies <= 23);
        pay(35000, "household-supplies");
        h.supplies += 7;
        break;
      }
      case "homeRest": {
        const h = activeHome();
        require(h.lastRest !== day && h.supplies > 0 && h.condition >= 20);
        h.lastRest = day;
        h.supplies--;
        h.condition -= 2;
        advance(s, 1200);
        s.energy = 100;
        s.hunger = Math.min(100, s.hunger + 35);
        break;
      }
      case "family": {
        const h = activeHome();
        require(
          (p.partner?.married || p.child) &&
            p.familyDay !== day &&
            h.supplies > 0,
        );
        h.supplies--;
        h.condition = Math.max(0, h.condition - 1);
        p.familyDay = day;
        advance(s, 150);
        s.happiness = Math.min(100, s.happiness + 15);
        break;
      }
      case "adopt": {
        const h = activeHome();
        require(
          p.partner?.married &&
            day - p.partner.marriedDay >= 3 &&
            !p.child &&
            h.supplies >= 7 &&
            h.condition >= 70,
        );
        pay(150000, "family-preparation");
        p.child = true;
        break;
      }
      case "social": {
        require(
          nearbySocial(s).some((n) => n.id === action.id) &&
            p.socialDays[action.id] !== day,
        );
        const d = districtState(s),
          bond = d.bonds[action.id] ?? 0;
        if (action.choice === "date") {
          const n = RESIDENTS.find((n) => n.id === action.id)!;
          // All residents are fictional adults. Respect an explicit preference to stay friends.
          require(!p.partner && n.personality !== "careful" && bond >= 40);
          p.partner = { id: n.id, since: day, married: false, marriedDay: -1 };
        } else {
          require(d.visits[action.id] !== day);
          if (action.choice === "gift") pay(10000, "gift");
          d.bonds[action.id] = Math.min(
            100,
            bond +
              (action.choice === "gift" ? 8 : action.choice === "time" ? 6 : 3),
          );
          d.visits[action.id] = day;
          s.district = d;
          advance(s, 75);
        }
        p.socialDays[action.id] = day;
        break;
      }
      case "marry": {
        require(
          p.partner &&
            !p.partner.married &&
            day - p.partner.since >= 3 &&
            (s.district?.bonds[p.partner.id] ?? 0) >= 75 &&
            Object.keys(p.homes).length &&
            nearbySocial(s).some((n) => n.id === p.partner!.id),
        );
        pay(100000, "ceremony");
        p.partner!.married = true;
        p.partner!.marriedDay = day;
        break;
      }
      case "separate":
        require(p.partner);
        p.partner = null;
        break;
      case "travel": {
        require(p.region !== "home");
        if (p.region === "town") {
          require(
            nearPoint(s, 22, 5) &&
              (s.deliveries >= 3 ||
                s.reputation >= 15 ||
                Object.values(s.businesses ?? {}).some((b) => b.completed > 0)),
          );
          pay(25000, "harbor-ferry");
          p.region = "harbor";
          p.visitedHarbor = true;
          s.position = { x: 70, z: -10 };
        } else {
          require(nearPoint(s, 70, -10));
          p.region = "town";
          s.position = { x: 19.5, z: 5 };
        }
        advance(s, 150);
        break;
      }
      case "buyVehicle": {
        require(
          p.region === "town" &&
            nearPoint(s, -22, 10) &&
            !p.vehicles[action.vehicle],
        );
        pay(VEHICLES[action.vehicle].price, `vehicle-${action.vehicle}`);
        const offset = Object.keys(p.vehicles).length * 2;
        p.vehicles[action.vehicle] = {
          x: -19.5,
          z: 10 + offset,
          region: "town",
          heading: 0,
          fuel: 100,
          condition: 100,
          distance: 0,
        };
        break;
      }
      case "mount": {
        const v = p.vehicles[action.vehicle];
        require(v && v.region === p.region && nearPoint(s, v.x, v.z, 3));
        require(
          v.condition > 0 && (action.vehicle === "bicycle" || v.fuel > 0),
        );
        p.driving = action.vehicle;
        s.position = { x: v.x, z: v.z };
        break;
      }
      case "dismount":
        require(p.driving);
        p.driving = null;
        break;
      case "service": {
        const v = p.vehicles[action.vehicle];
        require(v && v.region === p.region && nearPoint(s, v.x, v.z, 3));
        require(
          (p.region === "town" && nearPoint(s, -22, 10, 12)) ||
            (p.region === "harbor" && nearPoint(s, 70, -10, 12)),
        );
        require(v.condition < 100 || v.fuel < 100);
        pay(15000, "vehicle-service");
        v.condition = 100;
        v.fuel = 100;
        break;
      }
      case "tow": {
        const v = p.vehicles[action.vehicle];
        require(v);
        pay(10000, "vehicle-tow");
        v!.region = "town";
        v!.x = -19.5;
        v!.z = 10;
        break;
      }
      case "ship": {
        const v = p.vehicles[action.vehicle];
        require(v && p.region !== "home" && v.region !== p.region);
        require(
          p.region === "harbor" ? nearPoint(s, 70, -10) : nearPoint(s, 22, 5),
        );
        pay(15000, "vehicle-ferry");
        v!.region = p.region as "town" | "harbor";
        v!.x = p.region === "harbor" ? 74.2 : 19.5;
        v!.z = p.region === "harbor" ? -10 : 5;
        break;
      }
      case "recover": {
        p.driving = null;
        if (p.region === "home") {
          s.position = { x: 140, z: -3 };
        } else
          s.position =
            p.region === "town" ? { x: 0, z: -10 } : { x: 70, z: -10 };
        break;
      }
    }
    p.revision = Math.min(100000, p.revision + 1);
    Object.assign(state, validateSave(s));
    return true;
  } catch {
    return false;
  }
}
// Steering is pure simulation; collision geometry is supplied by the renderer.
export function driveVehicle(
  s: GameState,
  throttle: number,
  steering: number,
  dt: number,
  blocked: (x: number, z: number, radius: number) => boolean,
  brake = false,
) {
  const p = s.progression,
    kind = p?.driving;
  if (
    !p ||
    !kind ||
    !Number.isFinite(dt) ||
    dt <= 0 ||
    dt > 0.1 ||
    !Number.isFinite(throttle) ||
    !Number.isFinite(steering)
  )
    return;
  const v = p.vehicles[kind]!,
    config = VEHICLES[kind];
  if (brake || v.condition <= 0 || (kind !== "bicycle" && v.fuel <= 0)) return;
  const input = Math.max(-0.4, Math.min(1, throttle));
  if (Math.abs(input) < 0.05) return;
  v.heading = Math.atan2(
    Math.sin(
      v.heading +
        Math.max(-1, Math.min(1, steering)) * dt * 1.5 * Math.sign(input),
    ),
    Math.cos(
      v.heading +
        Math.max(-1, Math.min(1, steering)) * dt * 1.5 * Math.sign(input),
    ),
  );
  const distance = config.speed * dt * input * (v.condition < 25 ? 0.5 : 1);
  const x = v.x + Math.sin(v.heading) * distance,
    z = v.z + Math.cos(v.heading) * distance;
  const bounds = regionBounds(s);
  if (
    x < bounds.minX + config.radius ||
    x > bounds.maxX - config.radius ||
    z < bounds.minZ + config.radius ||
    z > bounds.maxZ - config.radius ||
    blocked(x, z, config.radius)
  )
    return;
  v.x = x;
  v.z = z;
  v.distance = Math.min(1e9, v.distance + Math.abs(distance));
  v.fuel = Math.max(0, v.fuel - Math.abs(distance) * config.fuel);
  v.condition = Math.max(0, v.condition - Math.abs(distance) * 0.015);
  s.position = { x, z };
}
