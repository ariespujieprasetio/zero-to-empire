import { describe, it, expect } from "vitest";
import {
  fresh,
  validateSave,
  command,
  CAREERS,
  careerState,
  interview,
  beginShift,
  shiftTask,
  answerTask,
  finishShift,
  careerRank,
  resign,
  abandonShift,
  type Profession,
} from "./index.js";
const jobs = Object.keys(CAREERS) as Profession[];
function hire(job: Profession) {
  const s = fresh();
  s.position = { x: CAREERS[job].x, z: CAREERS[job].z };
  expect(interview(s, job, "careful")).toBe(true);
  return s;
}
function complete(s: ReturnType<typeof fresh>, wrong = false) {
  const a = careerState(s).active!;
  for (let i = 0; i < 3; i++)
    expect(
      answerTask(s, a.id, i, wrong ? "invalid" : shiftTask(s)!.answer),
    ).toBe(true);
  return a.id;
}
describe("physical workplace careers", () => {
  it.each(jobs)(
    "%s interview, unique tasks, resume, wage and repeated-claim protection",
    (job) => {
      let s = hire(job);
      expect(beginShift(s, job)).toBe(true);
      const id = careerState(s).active!.id;
      expect(finishShift(s, id)).toBe(false);
      expect(answerTask(s, id, 0, shiftTask(s)!.answer)).toBe(true);
      expect(answerTask(s, id, 0, "replay")).toBe(false);
      s = validateSave(JSON.parse(JSON.stringify(s)));
      for (let step = 1; step < 3; step++)
        expect(answerTask(s, id, step, shiftTask(s)!.answer)).toBe(true);
      expect(finishShift(s, id)).toBe(true);
      expect(s.balance).toBe(500000 + CAREERS[job].wage);
      expect(finishShift(s, id)).toBe(false);
      expect(s.ledger.filter((e) => e.id === `career-${id}`)).toHaveLength(1);
      expect(careerState(validateSave(s)).progress[job].shifts).toBe(1);
    },
  );
  it("requires proximity, working hours, needs and no active courier contract", () => {
    const s = fresh();
    expect(interview(s, "barista", "careful")).toBe(false);
    s.position = { x: -5, z: -3 };
    expect(interview(s, "barista", "careless")).toBe(false);
    s.seconds = 0;
    expect(interview(s, "barista", "careful")).toBe(false);
    s.seconds = 1200;
    expect(interview(s, "barista", "careful")).toBe(true);
    s.energy = 1;
    expect(beginShift(s, "barista")).toBe(false);
    s.energy = 90;
    command(s, "apply");
    expect(beginShift(s, "barista")).toBe(false);
    s.job = "delivered";
    expect(beginShift(s, "barista")).toBe(true);
    expect(command(s, "apply")).toBe(false);
    s.position = { x: 0, z: -10 };
    expect(answerTask(s, 1, 0, "espresso")).toBe(false);
  });
  it("promotes after mastery and charges routine time/energy with lower performance", () => {
    const s = hire("barista");
    expect(beginShift(s, "barista", true)).toBe(false);
    for (let i = 0; i < 2; i++) {
      expect(beginShift(s, "barista")).toBe(true);
      expect(finishShift(s, complete(s))).toBe(true);
    }
    expect(careerRank(s, "barista")).toBe(1);
    expect(beginShift(s, "barista", true)).toBe(true);
    const before = s.seconds,
      energy = s.energy,
      balance = s.balance;
    expect(finishShift(s, 3)).toBe(true);
    expect(s.seconds - before).toBe(300);
    expect(energy - s.energy).toBeCloseTo(19.2);
    expect(s.balance - balance).toBe(36000);
  });
  it("dismisses after two bad shifts and allows reapplication", () => {
    const s = hire("sales");
    for (let i = 0; i < 2; i++) {
      beginShift(s, "sales");
      expect(finishShift(s, complete(s, true))).toBe(true);
    }
    expect(s.balance).toBe(500000);
    expect(careerState(s).employed).toBeNull();
    expect(careerState(s).last?.dismissed).toBe(true);
    expect(interview(s, "sales", "careful")).toBe(true);
  });
  it("rejects payout overflow atomically and prevents stale shifts after abandonment", () => {
    const s = hire("cashier");
    beginShift(s, "cashier");
    complete(s);
    s.balance = 1e9;
    s.ledger = [{ id: "opening", amount: 1e9, reason: "opening", at: 1200 }];
    const snapshot = structuredClone(s);
    expect(finishShift(s, 1)).toBe(false);
    expect(s).toEqual(snapshot);
    expect(resign(s)).toBe(false);
    expect(abandonShift(s)).toBe(true);
    expect(resign(s)).toBe(true);
    expect(finishShift(s, 1)).toBe(false);
  });
  it("preserves old saves and rejects mismatched or already-paid active shifts", () => {
    expect(validateSave(fresh()).careers).toBeUndefined();
    const s = hire("warehouse");
    beginShift(s, "warehouse");
    s.careers!.active!.id = 2;
    expect(() => validateSave(s)).toThrow("active shift");
    s.careers!.active!.id = 1;
    s.ledger.push({
      id: "career-1",
      amount: 0,
      reason: "career:warehouse",
      at: 1200,
    });
    expect(() => validateSave(s)).toThrow("active shift");
  });
});
