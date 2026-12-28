import { describe, it, expect } from "vitest";
import {
  fresh,
  command,
  transact,
  advance,
  validateSave,
  FixedClock,
} from "./index.js";
describe("economy and gameplay", () => {
  it("time skip computes hunger threshold interval like small steps", () => {
    const a = fresh(),
      b = fresh();
    a.hunger = b.hunger = 3;
    advance(a, 1200);
    for (let i = 0; i < 1200; i++) advance(b, 1);
    expect(a.health).toBeCloseTo(b.health, 6);
    expect(a.hunger).toBe(b.hunger);
  });
  it("completes courier with exactly one wage and repeatable new contracts", () => {
    const s = fresh();
    expect(command(s, "deliver")).toBe(false);
    command(s, "apply");
    command(s, "pickup");
    command(s, "pauseJob");
    expect(command(s, "deliver")).toBe(false);
    command(s, "pauseJob");
    expect(command(s, "deliver")).toBe(true);
    expect(command(s, "deliver")).toBe(false);
    expect(s.balance).toBe(565000);
    command(s, "apply");
    command(s, "pickup");
    command(s, "deliver");
    expect(s.balance).toBe(630000);
    expect(validateSave(s)).toEqual(s);
  });
  it("rejects insufficient funds, NaN, overflow and duplicate transactions atomically", () => {
    const s = fresh();
    expect(transact(s, "bad", -500001, "food")).toBe(false);
    expect(transact(s, "nan", NaN, "food")).toBe(false);
    expect(transact(s, "big", Number.MAX_SAFE_INTEGER, "food")).toBe(false);
    expect(transact(s, "opening", 500000, "opening")).toBe(false);
    expect(s.ledger).toHaveLength(1);
  });
  it("consumes real inventory and food restores needs", () => {
    const s = fresh();
    s.food = 0;
    expect(command(s, "eat")).toBe(false);
    command(s, "food");
    s.hunger = 40;
    command(s, "eat");
    expect(s.hunger).toBe(75);
    expect(s.food).toBe(0);
    expect(s.balance).toBe(482000);
  });
  it("rent is not billed twice; sleep crosses midnight without earnings", () => {
    const s = fresh();
    s.seconds = 3500;
    expect(command(s, "sleep")).toBe(false);
    command(s, "rent");
    expect(command(s, "rent")).toBe(false);
    command(s, "sleep");
    expect(s.seconds).toBe(4700);
    expect(s.balance).toBe(350000);
    expect(s.energy).toBe(100);
    advance(s, 7 * 3600);
    expect(command(s, "sleep")).toBe(false);
  });
  it("supports bankruptcy recovery through no-cost courier work", () => {
    const s = fresh();
    transact(s, "loss", -500000, "test");
    expect(command(s, "food")).toBe(false);
    command(s, "apply");
    command(s, "pickup");
    command(s, "deliver");
    expect(command(s, "food")).toBe(true);
  });
  it("rejects corrupt saves and version mismatch", () => {
    const s = fresh();
    expect(() => validateSave({ ...s, balance: 42 })).toThrow();
    expect(() => validateSave({ ...s, schemaVersion: 2 })).toThrow();
    expect(() =>
      validateSave({ ...s, ledger: [...s.ledger, ...s.ledger] }),
    ).toThrow();
    expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });
  it("fixed clock is framerate independent and discards background time", () => {
    const a = fresh(),
      b = fresh();
    const ca = new FixedClock(),
      cb = new FixedClock();
    for (let i = 0; i < 600; i++)
      ca.update(1 / 60, false, () => advance(a, 0.1));
    for (let i = 0; i < 300; i++)
      cb.update(1 / 30, false, () => advance(b, 0.1));
    expect(a.seconds).toBeCloseTo(b.seconds, 1);
    ca.update(3600, true, () => advance(a, 0.1));
    expect(a.seconds).toBeLessThan(1211);
    ca.update(3600, false, () => advance(a, 0.1));
    expect(a.seconds).toBeLessThan(1211);
  });
});
