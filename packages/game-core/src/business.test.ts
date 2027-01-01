import { describe, expect, it } from "vitest";
import {
  fresh,
  validateSave,
  command,
  advance,
  businessCommand,
  businessReport,
  businessTask,
  BUSINESSES,
  type BusinessAction,
  type BusinessKind,
  type GameState,
} from "./index.js";

function run(s: GameState, k: BusinessKind, action: BusinessAction) {
  expect(
    businessCommand(s, k, s.businesses?.[k]?.revision ?? 0, action),
    JSON.stringify(action),
  ).toBe(true);
}
function setup(k: BusinessKind) {
  const s = fresh();
  s.position = { x: BUSINESSES[k].x, z: BUSINESSES[k].z };
  run(s, k, { type: "open", amount: 300000 });
  run(s, k, { type: "equipment" });
  supply(s, k);
  return s;
}
function supply(s: GameState, k: BusinessKind) {
  for (const slot of ["a", "b"] as const)
    run(s, k, { type: "order", slot, qty: 10, express: true });
  run(s, k, { type: "receive" });
}
function complete(s: GameState, k: BusinessKind, wrong = false) {
  run(s, k, { type: "start", automatic: false });
  for (let step = 0; step < 3; step++) {
    const b = s.businesses![k]!;
    if (b.active!.readyAt > s.seconds) run(s, k, { type: "wait" });
    run(s, k, {
      type: "answer",
      id: b.active!.id,
      step,
      answer: wrong ? "wrong" : businessTask(k, b)!,
    });
  }
  run(s, k, { type: "finish" });
}
describe("owner businesses", () => {
  it("preserves old saves and rejects corrupt assets and unpaired capital", () => {
    expect(validateSave(fresh()).businesses).toBeUndefined();
    const s = setup("coffee");
    expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
    const corrupt = structuredClone(s);
    corrupt.businesses!.coffee!.stock.a.qty = 0;
    expect(() => validateSave(corrupt)).toThrow();
    s.ledger.find((l) => l.reason === "business:fund")!.reason = "gift";
    expect(() => validateSave(s)).toThrow();
  });
  it.each(["coffee", "market", "laundry"] as const)(
    "reconciles %s inventory, cash and profit with exactly-once completion",
    (k) => {
      const s = setup(k),
        before = businessReport(s.businesses![k]!);
      complete(s, k);
      const b = s.businesses![k]!,
        report = businessReport(b);
      expect(report.revenue).toBeGreaterThan(0);
      expect(report.wip).toBe(0);
      expect(report.cash - before.cash).toBe(
        report.revenue - BUSINESSES[k].utilities,
      );
      expect(before.inventory - report.inventory).toBe(report.cogs);
      expect(report.profit).toBe(
        report.revenue - report.cogs - report.expenses,
      );
      const snapshot = structuredClone(s);
      expect(businessCommand(s, k, b.revision, { type: "finish" })).toBe(false);
      expect(
        businessCommand(s, k, b.revision, { type: "start", automatic: false }),
      ).toBe(false);
      expect(s).toEqual(snapshot);
    },
  );
  it("guards stale requests, overdraft, lease, remote work and concurrent contracts atomically", () => {
    const s = setup("coffee"),
      snapshot = structuredClone(s),
      revision = s.businesses!.coffee!.revision;
    for (const action of [
      { type: "withdraw", amount: 1e9 },
      { type: "price", amount: NaN },
      { type: "staff", role: "manager", hire: true },
    ] as BusinessAction[]) {
      expect(businessCommand(s, "coffee", revision, action)).toBe(false);
      expect(s).toEqual(snapshot);
    }
    expect(
      businessCommand(s, "coffee", revision - 1, {
        type: "fund",
        amount: 1000,
      }),
    ).toBe(false);
    run(s, "coffee", { type: "start", automatic: false });
    expect(command(s, "apply")).toBe(false);
    run(s, "coffee", { type: "cancel" });
    expect(businessReport(s.businesses!.coffee!).loss).toBeGreaterThan(0);
    s.seconds += 3600;
    s.position = { x: 0, z: 0 };
    expect(
      businessCommand(s, "coffee", s.businesses!.coffee!.revision, {
        type: "start",
        automatic: false,
      }),
    ).toBe(false);
  });
  it("does not deliver stock early or create income during elapsed/offline time", () => {
    const s = fresh();
    s.position = { x: -5, z: -3 };
    run(s, "coffee", { type: "open", amount: 200000 });
    run(s, "coffee", { type: "order", slot: "a", qty: 10, express: false });
    expect(businessCommand(s, "coffee", 2, { type: "receive" })).toBe(false);
    advance(s, 75);
    run(s, "coffee", { type: "receive" });
    const cash = businessReport(s.businesses!.coffee!).cash;
    advance(s, 3600 * 90);
    expect(businessReport(s.businesses!.coffee!).cash).toBe(cash);
    expect(businessReport(s.businesses!.coffee!).revenue).toBe(0);
  });
  it("conserves personal transfers and recovers after a loss without rewriting history", () => {
    const s = setup("coffee");
    run(s, "coffee", { type: "price", amount: 1000 });
    complete(s, "coffee", true);
    expect(businessReport(s.businesses!.coffee!).profit).toBeLessThan(0);
    const wallet = s.balance,
      cash = businessReport(s.businesses!.coffee!).cash;
    run(s, "coffee", { type: "fund", amount: 20000 });
    run(s, "coffee", { type: "withdraw", amount: 20000 });
    expect(s.balance).toBe(wallet);
    expect(businessReport(s.businesses!.coffee!).cash).toBe(cash);
    run(s, "coffee", { type: "price", amount: 12000 });
    s.seconds = 4800;
    s.energy = 100;
    s.hunger = 100;
    supply(s, "coffee");
    complete(s, "coffee");
    expect(s.businesses!.coffee!.completed).toBe(2);
  });
  it.each([7, 30, 90])(
    "seeded %i-day operations reconcile after every save/reload",
    (days) => {
      for (const kind of ["coffee", "market", "laundry"] as const) {
        let s = setup(kind);
        for (let day = 0; day < days; day++) {
          s.seconds = day * 3600 + 1200;
          s.energy = 100;
          s.hunger = 100;
          let b = s.businesses![kind]!;
          if (b.leaseUntil <= s.seconds) run(s, kind, { type: "renew" });
          if (b.condition < 40) run(s, kind, { type: "maintenance" });
          for (const [i, slot] of (["a", "b"] as const).entries()) {
            b = s.businesses![kind]!;
            if (
              b.stock[slot].qty <
              BUSINESSES[kind].capacity * BUSINESSES[kind].recipe[i]
            )
              run(s, kind, { type: "order", slot, qty: 10, express: true });
          }
          if (s.businesses![kind]!.shipments.length)
            run(s, kind, { type: "receive" });
          complete(s, kind);
          s = validateSave(JSON.parse(JSON.stringify(s)));
        }
        expect(s.businesses![kind]!.completed).toBe(days);
        if (days >= 30)
          expect(businessReport(s.businesses![kind]!).profit).toBeGreaterThan(
            0,
          );
      }
    },
    30000,
  );
  it("manager is gated and charges wages once for explicitly evaluated work", () => {
    const s = setup("coffee");
    for (let day = 0; day < 3; day++) {
      s.seconds = day * 3600 + 1200;
      s.energy = 100;
      s.hunger = 100;
      if (day) supply(s, "coffee");
      complete(s, "coffee");
    }
    run(s, "coffee", { type: "staff", role: "manager", hire: true });
    s.seconds = 12000;
    s.energy = 100;
    s.hunger = 100;
    supply(s, "coffee");
    run(s, "coffee", { type: "start", automatic: true });
    const wages = businessReport(s.businesses!.coffee!).wages;
    run(s, "coffee", { type: "finish" });
    expect(businessReport(s.businesses!.coffee!).wages).toBe(wages);
    expect(s.seconds).toBe(12600);
  });
});
