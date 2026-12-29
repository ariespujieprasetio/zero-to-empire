import { DISTRICT, type GameState, type Venue } from "@zte/shared";
import { advance, transact } from "./index.js";
export { DISTRICT, districtNames, type Venue } from "@zte/shared";
export const RESIDENTS = [
  "Aruna",
  "Bima",
  "Citra",
  "Damar",
  "Elang",
  "Farah",
  "Gilang",
  "Hana",
  "Intan",
  "Jati",
  "Kirana",
  "Lintang",
  "Maya",
  "Nala",
  "Oka",
  "Prita",
  "Raka",
  "Sari",
  "Tama",
  "Utari",
  "Vina",
  "Wira",
  "Yasmin",
  "Zaki",
  "Ayu",
  "Bagas",
  "Dewi",
  "Fajar",
  "Ratna",
  "Surya",
].map((name, index) => ({
  id: `resident-${index}`,
  name,
  shift: index % 3,
  personality: ["careful", "curious", "friendly"][index % 3],
}));
export function weatherAt(seconds: number): "clear" | "overcast" | "rain" {
  const block = Math.floor(seconds / 450);
  return (["clear", "overcast", "rain", "clear"] as const)[
    (block * 7 + Math.floor(block / 8) * 3) % 4
  ];
}
export function gathering(seconds: number) {
  const hour = (seconds % 3600) / 150,
    day = Math.floor(seconds / 3600);
  return hour >= 18 && hour < 21
    ? RESIDENTS.filter((_, i) => Math.floor(i / 3) === day % 10)
    : [];
}
export function residentAt(seconds: number, index: number) {
  const hour = (seconds % 3600) / 150,
    npc = RESIDENTS[index],
    start = 7 + npc.shift;
  const meeting =
    hour >= 18 &&
    hour < 21 &&
    Math.floor(index / 3) === Math.floor(seconds / 3600) % 10;
  const activity =
    hour < 5 || hour >= 22
      ? "home"
      : meeting
        ? "social"
        : hour >= start && hour < start + 7
          ? "work"
          : "walk";
  const phase = ((seconds * 0.35 + index * 17) % 88) / 44;
  return {
    id: npc.id,
    activity,
    active: activity === "walk" || activity === "social",
    x: meeting ? -20 : (index % 2 ? 1 : -1) * (index % 3 === 0 ? 19.5 : 2.6),
    z: meeting
      ? ((index % 3) - 1) * 1.8
      : -22 + (phase <= 1 ? phase : 2 - phase) * 44,
    facing: phase <= 1 ? 0 : Math.PI,
  };
}
export function visibleResidents(
  seconds: number,
  position: { x: number; z: number },
  quality: GameState["settings"]["quality"],
) {
  const cap = quality === "low" ? 6 : quality === "medium" ? 10 : 14;
  return RESIDENTS.map((_, i) => ({ ...residentAt(seconds, i), index: i }))
    .filter(
      (n) => n.active && Math.hypot(n.x - position.x, n.z - position.z) < 28,
    )
    .sort(
      (a, b) =>
        Math.hypot(a.x - position.x, a.z - position.z) -
          Math.hypot(b.x - position.x, b.z - position.z) || a.index - b.index,
    )
    .slice(0, cap);
}
export function districtState(
  s: GameState,
): NonNullable<GameState["district"]> {
  return (
    s.district ?? {
      training: { finance: 0, technical: 0 },
      visits: {},
      bonds: {},
    }
  );
}
function available(s: GameState, venue: Venue) {
  const d = DISTRICT[venue],
    h = (s.seconds % 3600) / 150;
  return (
    !s.careers?.active &&
    Math.hypot(s.position.x - d.x, s.position.z - d.z) <= 2.8 &&
    h >= d.hours[0] &&
    h < d.hours[1]
  );
}
export function cityEvent(seconds: number) {
  const day = Math.floor(seconds / 3600),
    h = (seconds % 3600) / 150;
  return {
    venue: (day % 2 ? "library" : "community") as Venue,
    active: h >= 14 && h < 16,
    kind: day % 2 ? "reading" : "volunteer",
  };
}
export function visitDistrict(s: GameState, venue: Venue) {
  if (!available(s, venue)) return false;
  const d = districtState(s),
    day = Math.floor(s.seconds / 3600),
    key = `visit-${venue}`;
  if (
    ["library", "workshop", "shelter", "gym", "community"].includes(venue) &&
    d.visits[key] === day
  )
    return false;
  let price = 0;
  if (venue === "clinic") {
    if (s.health >= 100) return false;
    price = 25000;
  } else if (venue === "market") {
    if (s.food > 96) return false;
    price = 45000;
  } else if (venue === "library" || venue === "workshop") {
    if (s.energy < 15) return false;
    price = venue === "library" ? 5000 : 12000;
  } else if (venue === "gym") {
    if (s.energy < 20 || s.hunger < 15) return false;
  } else if (venue === "busNorth" || venue === "busSouth") price = 5000;
  else if (venue !== "shelter" && venue !== "community") return false;
  if (
    price &&
    !transact(s, `service-${s.ledger.length}`, -price, `service:${venue}`)
  )
    return false;
  d.visits[key] = day;
  switch (venue) {
    case "clinic":
      advance(s, 75);
      s.health = Math.min(100, s.health + 40);
      break;
    case "market":
      s.food += 3;
      advance(s, 12.5);
      break;
    case "library":
    case "workshop": {
      const skill = venue === "library" ? "finance" : "technical";
      d.training[skill] = Math.min(
        10000,
        d.training[skill] + (d.training[skill] < 50 ? 10 : 3),
      );
      advance(s, 150);
      s.energy = Math.max(0, s.energy - 5);
      break;
    }
    case "gym":
      advance(s, 75);
      s.energy = Math.max(0, s.energy - 10);
      s.health = Math.min(100, s.health + 8);
      s.happiness = Math.min(100, s.happiness + 5);
      break;
    case "shelter":
      advance(s, 150);
      s.energy = Math.min(100, s.energy + 20);
      s.hunger = Math.min(100, s.hunger + 15);
      break;
    case "community":
      advance(s, 75);
      s.reputation = Math.min(100, s.reputation + 2);
      s.happiness = Math.min(100, s.happiness + 5);
      break;
    case "busSouth":
    case "busNorth":
      advance(s, 50);
      s.position = { x: 19.5, z: venue === "busSouth" ? 20 : 5 };
      break;
  }
  s.district = d;
  return true;
}
export function joinEvent(s: GameState) {
  const event = cityEvent(s.seconds),
    day = Math.floor(s.seconds / 3600),
    d = districtState(s);
  if (!event.active || !available(s, event.venue) || d.visits.event === day)
    return false;
  d.visits.event = day;
  advance(s, 150);
  s.happiness = Math.min(100, s.happiness + 10);
  s.reputation = Math.min(100, s.reputation + 3);
  s.district = d;
  return true;
}
export function greetResident(
  s: GameState,
  id: string,
  topic: "listen" | "rush",
) {
  const d = districtState(s),
    day = Math.floor(s.seconds / 3600);
  if (
    !available(s, "community") ||
    !gathering(s.seconds).some((n) => n.id === id) ||
    d.visits[id] === day
  )
    return false;
  d.visits[id] = day;
  d.bonds[id] = Math.min(
    100,
    Math.max(0, (d.bonds[id] ?? 0) + (topic === "listen" ? 5 : -2)),
  );
  advance(s, 12.5);
  s.district = d;
  return true;
}
