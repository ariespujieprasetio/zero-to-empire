import { BALANCE, type GameState } from "@zte/shared";
import { bankBalance, isOpen } from "./life.js";
import { specialistQualified } from "./skills.js";
export * from "./skills.js";
export * from "./interviews.js";
export * from "./navigation.js";
export * from "./progression.js";
export * from "./business.js";
import { businessBusy } from "./business.js";
export * from "./life.js";
export * from "./sync.js";
export * from "./careers.js";
export * from "./district.js";
export {
  BALANCE,
  stateSchema,
  validateSave,
  type GameState,
} from "@zte/shared";
export const fresh = (
  name = "Perantau",
  appearance: GameState["appearance"] = "teal",
  background: GameState["background"] = "traveler",
): GameState => ({
  schemaVersion: 1,
  name,
  appearance,
  background,
  avatar: { skin: "warm", hair: "short" },
  seconds: 1200,
  balance: 500000,
  ledger: [{ id: "opening", amount: 500000, reason: "opening", at: 1200 }],
  hunger: 85,
  energy: 90,
  health: 100,
  happiness: 75,
  reputation: background === "local" ? 10 : 0,
  food: background === "traveler" ? 1 : 0,
  rentedUntil: 0,
  job: "none",
  jobPaused: false,
  deliveries: 0,
  xp: 0,
  position: { x: 0, z: -10 },
  tutorial: true,
  settings: {
    language: "id",
    quality: "medium",
    sensitivity: 1,
    invert: false,
    reducedMotion: false,
    forward: "w",
  },
});
export function transact(
  s: GameState,
  id: string,
  amount: number,
  reason: string,
): boolean {
  if (s.ledger.length >= 10000 || s.ledger.some((t) => t.id === id))
    return false;
  if (
    !Number.isSafeInteger(amount) ||
    !Number.isSafeInteger(s.balance + amount) ||
    s.balance + amount < 0 ||
    s.balance + amount > 1e9
  )
    return false;
  s.ledger.push(Object.freeze({ id, amount, reason, at: s.seconds }));
  s.balance += amount;
  return true;
}
export function transfer(
  s: GameState,
  direction: "deposit" | "withdraw",
  amount: number,
  id: string,
) {
  if (!Number.isSafeInteger(amount) || amount <= 0) return false;
  const bank = bankBalance(s);
  if (direction === "withdraw" ? bank < amount : bank + amount > 1e9)
    return false;
  return transact(s, id, direction === "deposit" ? -amount : amount, direction);
}
export function advance(s: GameState, seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return;
  const starvingSeconds = Math.max(0, seconds - s.hunger / 0.006);
  s.seconds += seconds;
  s.hunger = Math.max(0, s.hunger - seconds * 0.006);
  s.energy = Math.max(0, s.energy - seconds * 0.004);
  // Recovery always remains available; starvation cannot permanently end a game.
  s.health = Math.max(25, s.health - starvingSeconds * 0.002);
}
export type Action =
  | "routineCourier"
  | "apply"
  | "pickup"
  | "deliver"
  | "pauseJob"
  | "food"
  | "eat"
  | "rent"
  | "rest"
  | "sleep";
export function command(s: GameState, action: Action): boolean {
  if (s.progression?.driving && action !== "eat" && action !== "pauseJob")
    return false;
  if (
    s.progression &&
    s.progression.region !== "town" &&
    !["eat", "rest", "pauseJob"].includes(action)
  )
    return false;
  if ((action === "apply" || action === "routineCourier") && businessBusy(s))
    return false;
  switch (action) {
    case "routineCourier":
      if (
        s.job !== "accepted" ||
        s.jobPaused ||
        s.careers?.active ||
        s.deliveries < 6 ||
        s.energy < 30 ||
        s.hunger < 15 ||
        !isOpen("coffee", s.seconds) ||
        Math.hypot(s.position.x + 5, s.position.z + 3) > 2.8
      )
        return false;
      if (
        !transact(
          s,
          `wage-${s.deliveries}`,
          Math.floor(
            (BALANCE.wage *
              (specialistQualified(s, "courier") ? 110 : 100) *
              2) /
              300,
          ),
          "wage",
        )
      )
        return false;
      advance(s, 300);
      s.energy = Math.max(0, s.energy - 18);
      s.job = "delivered";
      s.deliveries++;
      s.xp += Math.max(5, 20 - s.deliveries);
      s.reputation = Math.min(100, s.reputation + 1);
      return true;
    case "rest":
      advance(s, 75);
      s.energy = Math.min(100, s.energy + 12);
      s.happiness = Math.min(100, s.happiness + 8);
      return true;
    case "apply":
      if (s.careers?.active) return false;
      if (!isOpen("coffee", s.seconds)) return false;
      if (s.job !== "none" && s.job !== "delivered") return false;
      s.job = "accepted";
      s.jobPaused = false;
      return true;
    case "pickup":
      if (!isOpen("coffee", s.seconds)) return false;
      if (s.job !== "accepted" || s.jobPaused) return false;
      s.job = "carrying";
      return true;
    case "deliver":
      if (s.job !== "carrying" || s.jobPaused) return false;
      if (
        !transact(
          s,
          `wage-${s.deliveries}`,
          Math.floor(
            (BALANCE.wage * (specialistQualified(s, "courier") ? 110 : 100)) /
              100,
          ),
          "wage",
        )
      )
        return false;
      s.job = "delivered";
      s.deliveries++;
      s.xp += Math.max(5, 20 - s.deliveries);
      s.energy = Math.max(0, s.energy - 5);
      s.reputation = Math.min(100, s.reputation + 2);
      s.happiness = Math.min(100, s.happiness + 3);
      return true;
    case "pauseJob":
      if (s.job === "none" || s.job === "delivered") return false;
      s.jobPaused = !s.jobPaused;
      return true;
    case "food":
      if (
        s.food >= 99 ||
        !transact(s, `food-${s.ledger.length}`, -BALANCE.food, "food")
      )
        return false;
      s.food++;
      return true;
    case "eat":
      if (s.food < 1) return false;
      s.food--;
      s.hunger = Math.min(100, s.hunger + 35);
      s.health = Math.min(100, s.health + 5);
      s.happiness = Math.min(100, s.happiness + 4);
      return true;
    case "rent":
      if (
        s.rentedUntil > s.seconds ||
        !transact(s, `rent-${s.ledger.length}`, -BALANCE.rent, "rent")
      )
        return false;
      s.rentedUntil = s.seconds + 7 * BALANCE.daySeconds;
      return true;
    case "sleep":
      if (s.rentedUntil <= s.seconds) return false;
      advance(s, 1200);
      s.energy = 100;
      s.health = Math.min(100, s.health + 15);
      s.happiness = Math.min(100, s.happiness + 10);
      return true;
  }
}
export class FixedClock {
  private accumulator = 0;
  update(delta: number, paused: boolean, step: () => void) {
    if (paused) {
      this.accumulator = 0;
      return;
    }
    this.accumulator += Math.min(Math.max(delta, 0), 0.25);
    while (this.accumulator + 1e-9 >= 0.1) {
      step();
      this.accumulator -= 0.1;
    }
  }
}
