import { describe, it, expect } from "vitest";
import {
  fresh,
  transfer,
  bankBalance,
  validateSave,
  command,
  isOpen,
  calendar,
  movementSpeed,
  pedestrian,
  skills,
} from "./index.js";
describe("Phase 1 life extensions", () => {
  it("conserves wallet+savings and rejects duplicate or unfunded transfers", () => {
    const s = fresh();
    expect(transfer(s, "deposit", 50000, "a")).toBe(true);
    expect(s.balance).toBe(450000);
    expect(bankBalance(s)).toBe(50000);
    expect(transfer(s, "deposit", 50000, "a")).toBe(false);
    expect(transfer(s, "withdraw", 50001, "b")).toBe(false);
    expect(transfer(s, "withdraw", 50000, "c")).toBe(true);
    expect(s.balance + bankBalance(s)).toBe(500000);
    expect(transfer(s, "deposit", NaN, "n")).toBe(false);
    expect(transfer(s, "deposit", 1.5, "f")).toBe(false);
    expect(validateSave(s)).toEqual(s);
  });
  it("loads legacy v1 saves and rejects forged negative savings", () => {
    const s = fresh();
    delete s.avatar;
    expect(validateSave(s).avatar).toBeUndefined();
    s.ledger.push({ id: "bad", amount: 1, reason: "withdraw", at: s.seconds });
    s.balance++;
    expect(() => validateSave(s)).toThrow("Invalid savings");
  });
  it("shop boundaries and schedules follow virtual time, not wall time", () => {
    expect(isOpen("coffee", 6 * 150)).toBe(true);
    expect(isOpen("coffee", 22 * 150)).toBe(false);
    expect(isOpen("warung", 23 * 150)).toBe(true);
    const s = fresh();
    s.seconds = 23 * 150;
    expect(command(s, "apply")).toBe(false);
    expect(pedestrian(s.seconds, 0).active).toBe(false);
    expect(pedestrian(8 * 150, 0).active).toBe(true);
    expect(calendar(3600)).toMatchObject({ day: 2, time: "00:00" });
  });
  it("needs constrain sprint, rest restores needs and background adds skills", () => {
    const s = fresh();
    expect(movementSpeed(s, "sprint")).toBe(6);
    s.energy = 10;
    expect(movementSpeed(s, "walk")).toBe(2);
    expect(movementSpeed(s, "sprint")).toBe(2.4);
    const before = s.seconds;
    expect(command(s, "rest")).toBe(true);
    expect(s.seconds - before).toBe(75);
    expect(s.energy).toBeGreaterThan(10);
    expect(skills(s).driving).toBe(15);
    expect(skills(fresh("A", "teal", "local")).communication).toBe(15);
  });
});
