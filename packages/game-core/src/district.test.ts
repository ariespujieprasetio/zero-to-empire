import { it, expect } from "vitest";
import {
  fresh,
  validateSave,
  DISTRICT,
  RESIDENTS,
  residentAt,
  visibleResidents,
  weatherAt,
  gathering,
  districtState,
  visitDistrict,
  joinEvent,
  greetResident,
  type Venue,
} from "./index.js";
function visit(venue: Venue) {
  const s = fresh();
  s.position = { x: DISTRICT[venue].x, z: DISTRICT[venue].z };
  return s;
}
it("defines 15 destinations and 30 deterministic scheduled residents with bounded rendering", () => {
  expect(Object.keys(DISTRICT)).toHaveLength(15);
  expect(new Set(RESIDENTS.map((n) => n.id)).size).toBe(30);
  expect(residentAt(0, 0).activity).toBe("home");
  expect(residentAt(1200, 0).activity).toBe("work");
  expect(gathering(18 * 150)).toHaveLength(3);
  expect(gathering(8 * 150)).toHaveLength(0);
  for (const quality of ["low", "medium", "high"] as const) {
    for (const seconds of [0, 750, 1200, 2700, 7200]) {
      const result = visibleResidents(seconds, { x: 0, z: 0 }, quality);
      expect(result.length).toBeLessThanOrEqual(
        quality === "low" ? 6 : quality === "medium" ? 10 : 14,
      );
      expect(result).toEqual(
        visibleResidents(seconds, { x: 0, z: 0 }, quality),
      );
    }
  }
  expect(
    new Set(Array.from({ length: 16 }, (_, i) => weatherAt(i * 450))).size,
  ).toBe(3);
});
it("training is daily, saved, bounded and charges real money/time", () => {
  let s = visit("library");
  expect(visitDistrict(s, "library")).toBe(true);
  expect(s.balance).toBe(495000);
  expect(s.seconds).toBe(1350);
  expect(districtState(s).training.finance).toBe(10);
  s = validateSave(JSON.parse(JSON.stringify(s)));
  expect(visitDistrict(s, "library")).toBe(false);
  s.seconds += 3600;
  expect(visitDistrict(s, "library")).toBe(true);
  expect(districtState(s).training.finance).toBe(20);
});
it("services deny remote/closed/insolvent/capacity requests without mutation", () => {
  const s = fresh();
  expect(visitDistrict(s, "market")).toBe(false);
  s.position = { x: 22, z: -20 };
  s.food = 98;
  const before = structuredClone(s);
  expect(visitDistrict(s, "market")).toBe(false);
  expect(s).toEqual(before);
  s.food = 0;
  s.seconds = 0;
  expect(visitDistrict(s, "market")).toBe(false);
  s.seconds = 1200;
  s.balance = 0;
  s.ledger = [];
  const broke = structuredClone(s);
  expect(visitDistrict(s, "market")).toBe(false);
  expect(s).toEqual(broke);
});
it("clinic, food market, shelter, gym and workshop have distinct real effects", () => {
  const c = visit("clinic");
  c.health = 40;
  expect(visitDistrict(c, "clinic")).toBe(true);
  expect(c.health).toBe(80);
  expect(c.balance).toBe(475000);
  const m = visit("market");
  expect(visitDistrict(m, "market")).toBe(true);
  expect(m.food).toBe(4);
  expect(m.balance).toBe(455000);
  const s = visit("shelter");
  s.balance = 0;
  s.ledger = [];
  s.energy = 0;
  s.hunger = 0;
  expect(visitDistrict(s, "shelter")).toBe(true);
  expect(s.energy).toBe(20);
  expect(s.hunger).toBe(15);
  expect(visitDistrict(s, "shelter")).toBe(false);
  const g = visit("gym");
  g.health = 70;
  expect(visitDistrict(g, "gym")).toBe(true);
  expect(g.health).toBe(78);
  expect(g.energy).toBeCloseTo(79.7);
  const w = visit("workshop");
  expect(visitDistrict(w, "workshop")).toBe(true);
  expect(districtState(w).training.technical).toBe(10);
});
it("transit conserves funds and uses safe arrival positions", () => {
  const s = visit("busSouth");
  expect(visitDistrict(s, "busSouth")).toBe(true);
  expect(s.position).toEqual({ x: 19.5, z: 20 });
  expect(s.balance).toBe(495000);
  expect(visitDistrict(s, "busNorth")).toBe(true);
  expect(s.position).toEqual({ x: 19.5, z: 5 });
  expect(s.balance).toBe(490000);
  expect(s.seconds).toBe(1300);
  validateSave(s);
});
it("events and relationships are time/location gated and cannot be farmed on reload", () => {
  let s = visit("community");
  expect(joinEvent(s)).toBe(false);
  s.seconds = 2100;
  expect(joinEvent(s)).toBe(true);
  expect(joinEvent(s)).toBe(false);
  s.seconds = 2700;
  expect(greetResident(s, "resident-0", "listen")).toBe(true);
  expect(districtState(s).bonds["resident-0"]).toBe(5);
  s = validateSave(JSON.parse(JSON.stringify(s)));
  expect(greetResident(s, "resident-0", "listen")).toBe(false);
  expect(greetResident(s, "resident-29", "listen")).toBe(false);
  expect(validateSave(fresh()).district).toBeUndefined();
});
