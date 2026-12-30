import { describe, it, expect } from "vitest";
import {
  fresh,
  advance,
  command,
  validateSave,
  transfer,
  bankBalance,
  CAREERS,
  INTERVIEWS,
  interview,
  beginShift,
  answerTask,
  shiftTask,
  finishShift,
  careerState,
  residentAt,
  residentDialogue,
  greetResident,
  districtState,
  type Profession,
} from "./index.js";

describe("Phase 2 acceptance", () => {
  it("offers four distinct bilingual interview scenarios and denies unsafe answers", () => {
    for (const lang of ["id", "en"] as const) {
      expect(
        new Set(Object.values(INTERVIEWS[lang]).map((s) => s.question)).size,
      ).toBe(4);
      for (const job of Object.keys(CAREERS) as Profession[]) {
        const s = fresh();
        s.position = { x: CAREERS[job].x, z: CAREERS[job].z };
        const before = structuredClone(s);
        expect(interview(s, job, "careless")).toBe(false);
        expect(s).toEqual(before);
        expect(INTERVIEWS[lang][job].feedback.length).toBeGreaterThan(30);
        expect(interview(s, job, "careful")).toBe(true);
      }
    }
  });
  it("keeps all resident routes continuous across schedule and day boundaries", () => {
    let maxStep = 0;
    for (const day of [0, 9, 10])
      for (let npc = 0; npc < 30; npc++) {
        let previous = residentAt(day * 3600, npc);
        for (let t = 1; t <= 3600; t++) {
          const p = residentAt(day * 3600 + t, npc);
          maxStep = Math.max(
            maxStep,
            Math.hypot(p.x - previous.x, p.z - previous.z),
          );
          const onLane =
            [2.6, 19.5].some((x) => Math.abs(Math.abs(p.x) - x) < 1e-8) ||
            Math.abs(Math.abs(p.z) - 26) < 1e-8;
          if (!onLane) throw new Error(`Resident ${npc} left lane at ${t}`);
          previous = p;
        }
      }
    expect(maxStep).toBeLessThan(1.2);
    expect(residentAt(18 * 150, 0)).toMatchObject({
      activity: "social",
      x: -19.5,
      z: -1.8,
    });
  });
  it("branches dialogue by personality, friendship and employment while guarding daily rewards", () => {
    let s = fresh();
    s.seconds = 2700;
    s.position = { x: -22, z: 0 };
    expect(residentDialogue(s, "invalid")).toBeNull();
    expect(residentDialogue(s, "resident-0")!.prompt).not.toBe(
      residentDialogue(s, "resident-1")!.prompt,
    );
    expect(greetResident(s, "resident-0", "work")).toBe(false);
    expect(greetResident(s, "resident-2", "encourage")).toBe(true);
    expect(districtState(s).bonds["resident-2"]).toBe(7);
    s = validateSave(JSON.parse(JSON.stringify(s)));
    expect(greetResident(s, "resident-2", "listen")).toBe(false);
    s.district!.bonds["resident-0"] = 10;
    const advice = residentDialogue(s, "resident-0")!;
    expect(advice.workUnlocked).toBe(true);
    expect(advice.replies.work).toContain("kurir");
    s.careers = careerState(s);
    s.careers.employed = "sales";
    expect(residentDialogue(s, "resident-0")!.replies.work).toContain(
      "spesialis",
    );
    expect(greetResident(s, "resident-0", "work")).toBe(true);
    expect(districtState(s).bonds["resident-0"]).toBe(12);
  });
  it("trained courier consumes an accepted contract once and rejects overflow atomically", () => {
    const s = fresh();
    s.position = { x: -5, z: -3 };
    expect(command(s, "apply")).toBe(true);
    expect(command(s, "routineCourier")).toBe(false);
    s.deliveries = 6;
    const before = s.seconds;
    expect(command(s, "routineCourier")).toBe(true);
    expect(s.seconds - before).toBe(300);
    expect(s.balance).toBe(543333);
    const paid = structuredClone(s);
    expect(command(s, "routineCourier")).toBe(false);
    expect(s).toEqual(paid);
    expect(command(s, "apply")).toBe(true);
    s.balance = 1e9;
    s.ledger = [
      { id: "opening", reason: "opening", at: s.seconds, amount: 1e9 },
    ];
    const full = structuredClone(s);
    expect(command(s, "routineCourier")).toBe(false);
    expect(s).toEqual(full);
  });
  it.each([...Object.keys(CAREERS), "courier"])(
    "%s sustains 90 virtual days with food, rent, bank and reloads",
    (job) => {
      let s = fresh();
      if (job !== "courier") {
        const site = CAREERS[job as Profession];
        s.position = { x: site.x, z: site.z };
        expect(interview(s, job as Profession, "careful")).toBe(true);
      }
      for (let day = 0; day < 90; day++) {
        advance(s, Math.max(0, day * 3600 + 1200 - s.seconds));
        if (s.rentedUntil <= s.seconds) expect(command(s, "rent")).toBe(true);
        expect(command(s, "food")).toBe(true);
        expect(command(s, "eat")).toBe(true);
        for (let shift = 0; shift < 2; shift++) {
          if (job === "courier") {
            s.position = { x: -5, z: -3 };
            expect(command(s, "apply")).toBe(true);
            if (day > 2) expect(command(s, "routineCourier")).toBe(true);
            else {
              expect(command(s, "pickup")).toBe(true);
              advance(s, 150);
              expect(command(s, "deliver")).toBe(true);
            }
            expect(command(s, "deliver")).toBe(false);
          } else {
            expect(beginShift(s, job as Profession, day > 2)).toBe(true);
            const a = s.careers!.active!;
            if (!a.automatic)
              for (let step = 0; step < 3; step++)
                expect(answerTask(s, a.id, step, shiftTask(s)!.answer)).toBe(
                  true,
                );
            expect(finishShift(s, a.id)).toBe(true);
            expect(finishShift(s, a.id)).toBe(false);
          }
        }
        expect(transfer(s, "deposit", 10000, `saving-${day}`)).toBe(true);
        expect(transfer(s, "withdraw", 5000, `withdraw-${day}`)).toBe(true);
        // Rent can expire during the shift even if it was valid at 08:00.
        if (s.rentedUntil <= s.seconds) expect(command(s, "rent")).toBe(true);
        expect(command(s, "sleep")).toBe(true);
        s = validateSave(JSON.parse(JSON.stringify(s)));
        expect(new Set(s.ledger.map((e) => e.id)).size).toBe(s.ledger.length);
        expect(s.balance + bankBalance(s)).toBeGreaterThan(0);
        expect(s.health).toBeGreaterThan(25);
      }
      expect(bankBalance(s)).toBe(450000);
      expect(s.balance + bankBalance(s)).toBeGreaterThan(500000);
    },
  );
});
