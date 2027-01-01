// Shortest-arc exponential smoothing is independent of frame rate.
export function followHeading(current: number, target: number, dt: number) {
  const delta = Math.atan2(
    Math.sin(target - current),
    Math.cos(target - current),
  );
  return current + delta * (1 - Math.exp(-3 * Math.max(0, dt)));
}
