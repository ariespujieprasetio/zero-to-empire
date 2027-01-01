import { expect, it } from "vitest";
import { followHeading } from "./cameraFollow";
import { fresh, validateSave } from "@zte/game-core";
it("preserves old saves and migrates conflicting forward bindings", () => {
  const s = fresh();
  expect(validateSave(s).settings.cameraFollow).toBeUndefined();
  s.settings.forward = "q";
  s.settings.cameraFollow = false;
  const loaded = validateSave(JSON.parse(JSON.stringify(s)));
  expect(loaded.settings.forward).toBe("w");
  expect(loaded.settings.cameraFollow).toBe(false);
  expect(loaded.ledger).toEqual(s.ledger);
});
it("follows the shortest arc across wraparound without a sudden turn", () => {
  const next = followHeading(Math.PI - 0.1, -Math.PI + 0.1, 1 / 60);
  expect(next).toBeGreaterThan(Math.PI - 0.1);
  expect(next).toBeLessThan(Math.PI + 0.1);
});
it("converges equally at 30 and 120 FPS and remains still when paused", () => {
  const sample = (fps: number) => {
    let yaw = 0;
    for (let i = 0; i < fps; i++) yaw = followHeading(yaw, 1, 1 / fps);
    return yaw;
  };
  expect(sample(30)).toBeCloseTo(sample(120), 10);
  expect(followHeading(0.5, 1, 0)).toBe(0.5);
});
