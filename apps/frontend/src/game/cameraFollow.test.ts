import { expect, it } from "vitest";
import { followHeading, keyboardMovementYaw } from "./cameraFollow";
import { fresh, validateSave } from "@zte/game-core";
it("rebases forward after a turn while held directions stay stable", () => {
  const turnedCamera = Math.PI / 2;
  expect(keyboardMovementYaw(0, turnedCamera, "d", "d")).toBe(0);
  const basis = keyboardMovementYaw(0, turnedCamera, "d", "w");
  expect(Math.sin(basis)).toBeCloseTo(1);
  expect(Math.cos(basis)).toBeCloseTo(0);
  expect(keyboardMovementYaw(basis, 2, "w", "w")).toBe(basis);
  expect(keyboardMovementYaw(0, turnedCamera, "", "w")).toBe(turnedCamera);
  expect(keyboardMovementYaw(0, turnedCamera, "d,w", "w")).toBe(turnedCamera);
});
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
