import { Scene } from "@babylonjs/core/scene";
import { PBRMaterial } from "@babylonjs/core/Materials/PBR/pbrMaterial";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { Color3 } from "@babylonjs/core/Maths/math.color";

/** Low uses the same authored colors/textures with simpler diffuse lighting. */
export function materialQualitySwitcher(scene: Scene) {
  const materials = new Map<PBRMaterial, StandardMaterial>();
  const entries = scene.meshes.flatMap((mesh) => {
    const original = mesh.material;
    if (!(original instanceof PBRMaterial)) return [];
    let low = materials.get(original);
    if (!low) {
      low = new StandardMaterial(`${original.name}-low`, scene);
      low.diffuseColor = original.albedoColor.clone();
      low.diffuseTexture = original.albedoTexture;
      low.specularColor = Color3.Black();
      low.maxSimultaneousLights = 2;
      materials.set(original, low);
    }
    return [{ mesh, original, low }];
  });
  return (low: boolean) => {
    for (const entry of entries) {
      if (!entry.mesh.isDisposed())
        entry.mesh.material = low ? entry.low : entry.original;
    }
  };
}
