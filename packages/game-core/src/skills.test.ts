import { describe, it, expect } from "vitest";
import {
  fresh,
  skills,
  skillLevel,
  careerState,
  careerRank,
  specialistQualified,
  beginShift,
  answerTask,
  shiftTask,
  finishShift,
  validateSave,
  command,
  visitDistrict,
} from "./index.js";

describe("derived skills and specialist wages", () => {
  it("credits legacy training/mastery without changing saves or replaying XP", () => {
    const s = fresh();
    s.careers = careerState(s);
    s.careers.progress.sales.mastery = 12;
    s.careers.progress.cashier.mastery = 6;
    s.district = {
      training: { finance: 10, technical: 10 },
      visits: {},
      bonds: {},
    };
    const before = structuredClone(s);
    const xp = skills(s);
    expect(Object.keys(xp)).toHaveLength(8);
    expect(xp).toMatchObject({
      leadership: 9,
      negotiation: 24,
      marketing: 24,
      financialManagement: 22,
      entrepreneurship: 17,
    });
    expect(skillLevel(19)).toBe(0);
    expect(skillLevel(20)).toBe(1);
    expect(skills(validateSave(JSON.parse(JSON.stringify(s))))).toEqual(xp);
    expect(skills(s)).toEqual(xp);
    expect(s).toEqual(before);
    expect(careerRank(s, "sales")).toBe(2);
    expect(specialistQualified(s, "sales")).toBe(true);
    expect(specialistQualified(s, "cashier")).toBe(false);
  });
  it("library training unlocks cashier specialization once, with daily claim protection", () => {
    const s = fresh();
    s.careers = careerState(s);
    s.careers.progress.cashier.mastery = 12;
    s.careers.progress.sales.mastery = 5;
    s.district = {
      training: { finance: 10, technical: 0 },
      visits: {},
      bonds: {},
    };
    expect(specialistQualified(s, "cashier")).toBe(false);
    s.position = { x: -22, z: -10 };
    expect(visitDistrict(s, "library")).toBe(true);
    expect(specialistQualified(s, "cashier")).toBe(true);
    const before = structuredClone(s);
    expect(visitDistrict(s, "library")).toBe(false);
    expect(s).toEqual(before);
  });
  it("requires both job experience and every specialist skill", () => {
    const s = fresh();
    s.careers = careerState(s);
    s.careers.progress.warehouse.mastery = 12;
    expect(specialistQualified(s, "warehouse")).toBe(false);
    s.careers.progress.barista.mastery = 28;
    expect(specialistQualified(s, "warehouse")).toBe(true);
    s.careers.progress.warehouse.mastery = 11;
    expect(specialistQualified(s, "warehouse")).toBe(false);
  });
  it("scales specialist pay by performance, reduces mastery gains and rejects duplicate rewards", () => {
    const s = fresh();
    s.position = { x: 5, z: -21 };
    s.careers = careerState(s);
    s.careers.employed = "sales";
    s.careers.progress.sales.mastery = 12;
    expect(beginShift(s, "sales")).toBe(true);
    for (let step = 0; step < 3; step++)
      answerTask(s, 1, step, step ? shiftTask(s)!.answer : "wrong");
    expect(finishShift(s, 1)).toBe(true);
    expect(s.balance).toBe(555000); // 55k * (1 + .4 + .1) * 2/3
    expect(s.careers.progress.sales.mastery).toBe(13);
    const before = structuredClone(s);
    expect(finishShift(s, 1)).toBe(false);
    expect(s).toEqual(before);
    expect(skills(validateSave(s))).toEqual(skills(before));
  });
  it("failed work grants no skill credit", () => {
    const s = fresh();
    s.position = { x: 5, z: -21 };
    s.careers = careerState(s);
    s.careers.employed = "sales";
    const xp = skills(s);
    beginShift(s, "sales");
    for (let step = 0; step < 3; step++) answerTask(s, 1, step, "wrong");
    expect(finishShift(s, 1)).toBe(true);
    expect(skills(s)).toEqual(xp);
  });
  it("keeps entry courier wages and pays qualified courier exactly once", () => {
    const s = fresh();
    s.job = "carrying";
    expect(command(s, "deliver")).toBe(true);
    expect(s.balance).toBe(565000);
    s.deliveries = 10;
    s.xp = 100;
    s.job = "carrying";
    expect(specialistQualified(s, "courier")).toBe(true);
    expect(command(s, "deliver")).toBe(true);
    expect(s.balance).toBe(636500);
    const before = structuredClone(s);
    expect(command(s, "deliver")).toBe(false);
    expect(s).toEqual(before);
  });
});
