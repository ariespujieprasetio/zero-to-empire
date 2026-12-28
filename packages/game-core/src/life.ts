import type { GameState } from "@zte/shared";
export type Venue =
  | "coffee"
  | "kos"
  | "warehouse"
  | "warung"
  | "store"
  | "park";
export const hours: Record<Venue, readonly [number, number]> = {
  coffee: [6, 22],
  kos: [0, 24],
  warehouse: [0, 24],
  warung: [0, 24],
  store: [7, 21],
  park: [0, 24],
};
export function isOpen(venue: Venue, seconds: number) {
  const hour = (seconds % 3600) / 150;
  return hour >= hours[venue][0] && hour < hours[venue][1];
}
export function calendar(seconds: number) {
  const day = Math.floor(seconds / 3600);
  return {
    day: day + 1,
    month: Math.floor(day / 30) + 1,
    date: (day % 30) + 1,
    time: `${String(Math.floor((seconds % 3600) / 150)).padStart(2, "0")}:${String(Math.floor((seconds % 150) / 2.5)).padStart(2, "0")}`,
  };
}
export function bankBalance(state: GameState) {
  return -state.ledger.reduce(
    (sum, entry) =>
      sum + (["deposit", "withdraw"].includes(entry.reason) ? entry.amount : 0),
    0,
  );
}
export function skills(state: GameState) {
  return {
    communication:
      (state.background === "local" ? 15 : 0) + state.deliveries * 2,
    driving: (state.background === "traveler" ? 15 : 0) + state.xp,
  };
}
export type Pace = "walk" | "run" | "sprint";
export function movementSpeed(state: GameState, pace: Pace) {
  const tired = state.energy < 15 || state.hunger < 10 || state.health < 40;
  const requested = pace === "sprint" ? 6 : pace === "walk" ? 2 : 4;
  return tired ? Math.min(requested, 2.4) : requested;
}
// Schedule uses simulation time only; no offline advancement or wall-clock dependence.
export function pedestrian(seconds: number, index: number) {
  const hour = (seconds % 3600) / 150;
  const active = hour >= 6 && hour < 21;
  const phase = ((seconds * 0.45 + index * 13) % 80) / 40;
  return {
    active,
    x: index % 2 ? 4.3 : -4.3,
    z: -20 + (phase <= 1 ? phase : 2 - phase) * 40,
    facing: phase <= 1 ? 0 : Math.PI,
  };
}
