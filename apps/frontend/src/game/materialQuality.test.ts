import { it, expect } from "vitest";
import { NullEngine } from "@babylonjs/core/Engines/nullEngine";
import { Scene } from "@babylonjs/core/scene";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { PBRMaterial } from "@babylonjs/core/Materials/PBR/pbrMaterial";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { materialQualitySwitcher } from "./materialQuality";

it("reuses Low materials and restores original PBR without changing shared colors or geometry", () => {
  const engine = new NullEngine(),
    scene = new Scene(engine);
  try {
    const original = new PBRMaterial("wall", scene);
    original.albedoColor = Color3.FromHexString("#558e83");
    const a = MeshBuilder.CreateBox("a", {}, scene),
      b = MeshBuilder.CreateBox("b", {}, scene);
    a.material = b.material = original;
    const switchQuality = materialQualitySwitcher(scene),
      count = scene.materials.length;
    switchQuality(true);
    expect(a.material).toBeInstanceOf(StandardMaterial);
    expect(a.material).toBe(b.material);
    expect(
      (a.material as StandardMaterial).diffuseColor.equals(
        original.albedoColor,
      ),
    ).toBe(true);
    for (let n = 0; n < 10; n++) {
      switchQuality(false);
      expect(a.material).toBe(original);
      switchQuality(true);
    }
    expect(scene.materials.length).toBe(count);
    expect(scene.meshes).toHaveLength(2);
    expect(scene.materials).toContain(original);
  } finally {
    scene.dispose();
    engine.dispose();
  }
});
