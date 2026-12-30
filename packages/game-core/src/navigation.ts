// Walkable lane graph: cross the block only at its unobstructed ends.
export type Point = { x: number; z: number };
export function pedestrianRoute(from: Point, to: Point): Point[] {
  if (from.x === to.x) return [from, to];
  const cross =
    Math.abs(from.z - 26) + Math.abs(to.z - 26) <=
    Math.abs(from.z + 26) + Math.abs(to.z + 26)
      ? 26
      : -26;
  return [from, { x: from.x, z: cross }, { x: to.x, z: cross }, to];
}
export function alongRoute(from: Point, to: Point, fraction: number) {
  const route = pedestrianRoute(from, to);
  const lengths = route
    .slice(1)
    .map((p, i) => Math.hypot(p.x - route[i].x, p.z - route[i].z));
  let remaining =
    Math.max(0, Math.min(1, fraction)) * lengths.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lengths.length; i++) {
    if (remaining <= lengths[i] || i === lengths.length - 1) {
      const a = route[i],
        b = route[i + 1],
        t = lengths[i] ? remaining / lengths[i] : 0;
      return {
        x: a.x + (b.x - a.x) * t,
        z: a.z + (b.z - a.z) * t,
        facing: Math.atan2(b.x - a.x, b.z - a.z),
      };
    }
    remaining -= lengths[i];
  }
  return { ...to, facing: 0 };
}
