import { expect, it } from "vitest";
import {
  fresh,
  transact,
  validateSave,
  progression,
  progressionCommand,
  driveVehicle,
  vehicleKinds,
  residentAt,
  milestones,
  command,
  type GameState,
  type ProgressAction,
} from "./index.js";
function rich() {
  const s = fresh();
  transact(s, "fixture", 15000000, "test-fixture");
  return s;
}
function run(s: GameState, action: ProgressAction) {
  expect(
    progressionCommand(s, progression(s).revision, action),
    JSON.stringify(action),
  ).toBe(true);
}
it("revision capacity never blocks free home exits or recovery", () => {
  const s = rich();
  s.position = { x: 5, z: -8 };
  run(s, { type: "buyHome", home: "townhouse" });
  run(s, { type: "enterHome", home: "townhouse" });
  s.progression!.revision = 100000;
  run(s, { type: "exitHome" });
  run(s, { type: "recover" });
  expect(s.progression!.region).toBe("town");
  expect(
    progressionCommand(s, 100000, { type: "buyVehicle", vehicle: "car" }),
  ).toBe(false);
});
it("old saves remain valid; invalid district, ownership and driving snapshots are rejected", () => {
  expect(validateSave(fresh()).progression).toBeUndefined();
  const s = fresh();
  s.position.x = 140;
  expect(() => validateSave(s)).toThrow();
  s.progression = progression(fresh());
  s.progression.region = "home";
  expect(() => validateSave(s)).toThrow();
});
it("property purchase is atomic and replay safe; interior, upkeep and rest survive reload", () => {
  let s = rich();
  s.position = { x: 5, z: -8 };
  const revision = progression(s).revision;
  run(s, { type: "buyHome", home: "townhouse" });
  const paid = s.balance;
  expect(
    progressionCommand(s, revision, { type: "buyHome", home: "townhouse" }),
  ).toBe(false);
  expect(s.balance).toBe(paid);
  run(s, { type: "enterHome", home: "townhouse" });
  run(s, { type: "supplies" });
  run(s, { type: "homeRest" });
  const snapshot = structuredClone(s);
  expect(
    progressionCommand(s, progression(s).revision, { type: "homeRest" }),
  ).toBe(false);
  expect(s).toEqual(snapshot);
  s = validateSave(JSON.parse(JSON.stringify(s)));
  expect(s.progression!.homes.townhouse!.condition).toBe(98);
  run(s, { type: "maintainHome" });
  run(s, { type: "exitHome" });
  expect(s.progression!.region).toBe("town");
});
it("insufficient funds, wrong location and active work cannot grant assets", () => {
  const s = fresh(),
    before = structuredClone(s);
  expect(progressionCommand(s, 0, { type: "buyHome", home: "townhouse" })).toBe(
    false,
  );
  expect(s).toEqual(before);
  s.position = { x: 5, z: -8 };
  expect(progressionCommand(s, 0, { type: "buyHome", home: "townhouse" })).toBe(
    false,
  );
  expect(s.balance).toBe(before.balance);
});
it.each(vehicleKinds)(
  "%s can be owned, mounted, steered, parked and saved with conserved running costs",
  (vehicle) => {
    let s = rich();
    s.position = { x: -22, z: 10 };
    run(s, { type: "buyVehicle", vehicle });
    run(s, { type: "mount", vehicle });
    const balance = s.balance;
    for (let i = 0; i < 30; i++) driveVehicle(s, 1, 0.2, 0.05, () => false);
    expect(s.progression!.vehicles[vehicle]!.distance).toBeGreaterThan(0);
    expect(s.position.x).toBeGreaterThan(-19.5);
    expect(s.balance).toBe(balance);
    const before = structuredClone(s);
    driveVehicle(s, 1, 0, 0.05, () => true);
    expect(s.position).toEqual(before.position);
    driveVehicle(s, 1, 0, 100, () => false);
    expect(s).toEqual(before);
    expect(command(s, "apply")).toBe(false);
    s = validateSave(JSON.parse(JSON.stringify(s)));
    run(s, { type: "dismount" });
    run(s, { type: "tow", vehicle });
    s.position = { x: -22, z: 10 };
    run(s, { type: "service", vehicle });
    expect(s.progression!.vehicles[vehicle]!.condition).toBe(100);
  },
);
it("empty fuel blocks driving but never prevents free dismount and recovery", () => {
  const s = rich();
  s.position = { x: -22, z: 10 };
  run(s, { type: "buyVehicle", vehicle: "car" });
  run(s, { type: "mount", vehicle: "car" });
  s.progression!.vehicles.car!.fuel = 0;
  const before = structuredClone(s.position);
  driveVehicle(s, 1, 0, 0.05, () => false);
  expect(s.position).toEqual(before);
  run(s, { type: "dismount" });
  run(s, { type: "recover" });
  expect(s.position).toEqual({ x: 0, z: -10 });
});
it("harbour unlock, vehicle shipping, home and free return cannot strand an insolvent player", () => {
  let s = rich();
  s.position = { x: -22, z: 10 };
  run(s, { type: "buyVehicle", vehicle: "bicycle" });
  s.position = { x: 22, z: 5 };
  expect(
    progressionCommand(s, progression(s).revision, { type: "travel" }),
  ).toBe(false);
  s.deliveries = 3;
  run(s, { type: "travel" });
  run(s, { type: "ship", vehicle: "bicycle" });
  expect(s.progression!.vehicles.bicycle!.region).toBe("harbor");
  s.position = { x: 76, z: -3 };
  run(s, { type: "buyHome", home: "apartment" });
  run(s, { type: "enterHome", home: "apartment" });
  s = validateSave(JSON.parse(JSON.stringify(s)));
  run(s, { type: "exitHome" });
  transact(s, "spend-fixture", -s.balance, "fixture");
  s.position = { x: 70, z: -10 };
  run(s, { type: "travel" });
  expect(s.balance).toBe(0);
  expect(s.progression!.region).toBe("town");
  expect(milestones(s).explorer).toBe(true);
});
it("adult consent, daily social limits, marriage and optional family progression persist", () => {
  let s = rich();
  s.position = { x: 5, z: -8 };
  run(s, { type: "buyHome", home: "townhouse" });
  s.seconds = 2700;
  s.district = {
    training: { finance: 0, technical: 0 },
    visits: {},
    bonds: { "resident-1": 80, "resident-0": 80 },
  };
  const meet = (index: number) => {
    const n = residentAt(s.seconds, index);
    s.position = { x: n.x, z: n.z };
  };
  meet(0);
  expect(
    progressionCommand(s, progression(s).revision, {
      type: "social",
      id: "resident-0",
      choice: "date",
    }),
  ).toBe(false);
  meet(1);
  run(s, { type: "social", id: "resident-1", choice: "date" });
  expect(
    progressionCommand(s, progression(s).revision, {
      type: "social",
      id: "resident-1",
      choice: "gift",
    }),
  ).toBe(false);
  expect(
    progressionCommand(s, progression(s).revision, { type: "marry" }),
  ).toBe(false);
  s.seconds = 3 * 3600 + 2700;
  meet(1);
  run(s, { type: "marry" });
  s.seconds = 6 * 3600 + 1200;
  s.position = { x: 5, z: -8 };
  run(s, { type: "enterHome", home: "townhouse" });
  run(s, { type: "supplies" });
  run(s, { type: "adopt" });
  run(s, { type: "family" });
  expect(
    progressionCommand(s, progression(s).revision, { type: "family" }),
  ).toBe(false);
  s = validateSave(JSON.parse(JSON.stringify(s)));
  expect(s.progression!.child).toBe(true);
  run(s, { type: "separate" });
  expect(s.progression!.partner).toBeNull();
  expect(s.progression!.child).toBe(true);
});
