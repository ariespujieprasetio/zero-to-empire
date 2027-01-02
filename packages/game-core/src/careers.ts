import type { GameState, Profession } from "@zte/shared";
import { advance, transact } from "./index.js";
import { specialistQualified } from "./skills.js";
import { businessBusy } from "./business.js";
export type { Profession } from "@zte/shared";
export const CAREERS = {
  barista: { venue: "coffee", x: -5, z: -3, opens: 6, closes: 22, wage: 45000 },
  warehouse: {
    venue: "warehouse",
    x: 5,
    z: 17,
    opens: 6,
    closes: 20,
    wage: 50000,
  },
  sales: { venue: "store", x: 5, z: -21, opens: 7, closes: 21, wage: 55000 },
  cashier: { venue: "warung", x: -5, z: 10, opens: 7, closes: 21, wage: 48000 },
} as const;
export function careerState(s: GameState): NonNullable<GameState["careers"]> {
  return (
    s.careers ?? {
      serial: 0,
      employed: null,
      active: null,
      last: null,
      progress: {
        barista: { shifts: 0, mastery: 0, strikes: 0 },
        warehouse: { shifts: 0, mastery: 0, strikes: 0 },
        sales: { shifts: 0, mastery: 0, strikes: 0 },
        cashier: { shifts: 0, mastery: 0, strikes: 0 },
      },
    }
  );
}
export function careerRank(s: GameState, job: Profession) {
  return Math.min(3, Math.floor(careerState(s).progress[job].mastery / 6));
}
export function atWork(s: GameState, job: Profession) {
  const site = CAREERS[job];
  return Math.hypot(s.position.x - site.x, s.position.z - site.z) <= 2.8;
}
export function shiftOpen(s: GameState, job: Profession) {
  const site = CAREERS[job],
    hour = (s.seconds % 3600) / 150;
  return hour >= site.opens && hour < site.closes;
}
export function interview(s: GameState, job: Profession, answer: string) {
  const c = careerState(s);
  if (c.active || c.employed || !atWork(s, job) || !shiftOpen(s, job))
    return false;
  if (answer !== "careful") return false;
  c.employed = job;
  c.last = null;
  s.careers = c;
  advance(s, 12.5);
  return true;
}
export function resign(s: GameState) {
  const c = careerState(s);
  if (!c.employed || c.active) return false;
  c.employed = null;
  s.careers = c;
  return true;
}
export function beginShift(s: GameState, job: Profession, automatic = false) {
  if (s.progression?.driving) return false;
  if (businessBusy(s)) return false;
  const c = careerState(s);
  if (
    c.employed !== job ||
    c.active ||
    c.serial >= 10000 ||
    s.ledger.length >= 10000 ||
    !atWork(s, job) ||
    !shiftOpen(s, job) ||
    s.energy < (automatic ? 30 : 20) ||
    s.hunger < 15 ||
    ["accepted", "carrying"].includes(s.job)
  )
    return false;
  if (automatic && c.progress[job].mastery < 6) return false;
  c.serial++;
  c.last = null;
  c.active = { profession: job, id: c.serial, step: 0, mistakes: 0, automatic };
  s.careers = c;
  return true;
}
// Deterministic, persisted task sequence: reload does not reroll an easier order.
export function shiftTask(s: GameState) {
  const a = careerState(s).active;
  if (!a || a.step >= 3) return null;
  const variant = (a.id - 1) % 2;
  if (a.profession === "barista") {
    const recipes = [
      ["espresso", "milk", "foam"],
      ["espresso", "water", "serve"],
    ];
    return {
      kind: "recipe",
      prompt: variant ? "americano" : "latte",
      options: ["espresso", "milk", "foam", "water", "serve"],
      answer: recipes[variant][a.step],
    };
  }
  if (a.profession === "warehouse") {
    const labels = ["fragile", "chilled", "dry"];
    const n = (a.step + variant) % 3;
    return {
      kind: "sort",
      prompt: labels[n],
      options: ["padded", "cold", "shelf"],
      answer: ["padded", "cold", "shelf"][n],
    };
  }
  if (a.profession === "sales") {
    const n = (a.step + variant) % 3;
    return {
      kind: "recommend",
      prompt: ["rainBudget", "studyBudget", "carryBudget"][n],
      options: ["umbrella", "notebook", "bag"],
      answer: ["umbrella", "notebook", "bag"][n],
    };
  }
  const total = [18000, 27000, 34000][(a.step + variant) % 3],
    paid = 50000;
  return {
    kind: "change",
    prompt: "change",
    options: [],
    answer: String(paid - total),
    total,
    paid,
  };
}
export function answerTask(
  s: GameState,
  shiftId: number,
  step: number,
  answer: string,
) {
  const c = careerState(s),
    a = c.active;
  if (
    !a ||
    a.id !== shiftId ||
    a.step !== step ||
    a.automatic ||
    !atWork(s, a.profession)
  )
    return false;
  const task = shiftTask(s);
  if (!task) return false;
  if (answer !== task.answer) a.mistakes++;
  a.step++;
  advance(s, 50);
  s.energy = Math.max(0, s.energy - 3);
  s.careers = c;
  return true;
}
export function finishShift(s: GameState, shiftId: number) {
  const c = careerState(s),
    a = c.active;
  if (
    !a ||
    a.id !== shiftId ||
    !atWork(s, a.profession) ||
    (!a.automatic && a.step !== 3)
  )
    return false;
  if (a.automatic && (s.energy < 30 || s.hunger < 15)) return false;
  const correct = a.automatic ? 2 : 3 - a.mistakes;
  const wage = Math.floor(
    (CAREERS[a.profession].wage *
      (100 +
        careerRank(s, a.profession) * 20 +
        (specialistQualified(s, a.profession) ? 10 : 0)) *
      correct) /
      300,
  );
  // All fallible validation/payment occurs before progress/time mutation.
  if (!transact(s, `career-${a.id}`, wage, `career:${a.profession}`))
    return false;
  if (a.automatic) {
    advance(s, 300);
    s.energy = Math.max(0, s.energy - 18);
  }
  const p = c.progress[a.profession];
  p.shifts++;
  if (correct >= 2) {
    p.mastery = Math.min(10000, p.mastery + (p.mastery >= 12 ? 1 : correct));
    p.strikes = 0;
  } else p.strikes = Math.min(2, p.strikes + 1);
  const dismissed = p.strikes === 2;
  if (dismissed) {
    c.employed = null;
    p.strikes = 0;
  }
  c.last = { profession: a.profession, wage, correct, dismissed };
  c.active = null;
  s.careers = c;
  s.reputation = Math.max(
    0,
    Math.min(100, s.reputation + (correct >= 2 ? 1 : -1)),
  );
  return true;
}
export function abandonShift(s: GameState) {
  const c = careerState(s);
  if (!c.active) return false;
  c.active = null;
  s.careers = c;
  return true;
}
