import { describe, it, expect } from "vitest";
import { NullEngine } from "@babylonjs/core/Engines/nullEngine";
import { Scene } from "@babylonjs/core/scene";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { batchStaticMeshes } from "./staticBatch";

describe("static geometry batching", () => {
  it("preserves world-space geometry/material while retaining collision, interaction and animated identities", () => {
    const engine = new NullEngine();
    const scene = new Scene(engine);
    try {
      const material = new StandardMaterial("wall", scene);
      const box = (name: string, x: number) => {
        const mesh = MeshBuilder.CreateBox(name, { size: 1 }, scene);
        mesh.position.x = x;
        mesh.material = material;
        return mesh;
      };
      const a = box("a", 1),
        b = box("b", 3);
      const collider = box("collider", 4);
      collider.checkCollisions = true;
      const counter = box("counter", 5);
      counter.metadata = { place: "coffee" };
      const animated = box("animated", 6);
      animated.parent = new TransformNode("npc", scene);
      const rain = box("rain-streaks", 7),
        light = box("warm-lamp-pool", 8);
      const far = box("far", 40);
      const result = batchStaticMeshes([
        a,
        b,
        collider,
        counter,
        animated,
        rain,
        light,
        far,
      ]);
      expect(result).toHaveLength(7);
      const merged = result.find((m) => m.name.startsWith("static-batch"))!;
      merged.computeWorldMatrix(true);
      expect(merged.material).toBe(material);
      expect(merged.getBoundingInfo().boundingBox.minimumWorld.x).toBeCloseTo(
        0.5,
      );
      expect(merged.getBoundingInfo().boundingBox.maximumWorld.x).toBeCloseTo(
        3.5,
      );
      expect(merged.getTotalVertices()).toBe(48);
      expect(a.isDisposed()).toBe(true);
      expect(b.isDisposed()).toBe(true);
      for (const mesh of [collider, counter, animated, rain, light, far]) {
        expect(result).toContain(mesh);
        expect(mesh.isDisposed()).toBe(false);
      }
    } finally {
      scene.dispose();
      engine.dispose();
    }
  });
});
