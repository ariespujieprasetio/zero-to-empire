import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import type { Scene } from "@babylonjs/core/scene";
import { BUSINESSES, type BusinessKind, type GameState } from "@zte/game-core";

// Bounded original props; parented meshes remain outside static batching.
export function businessWorld(scene: Scene, state: GameState) {
  const groups = (Object.keys(BUSINESSES) as BusinessKind[]).map((kind, i) => {
    const site = BUSINESSES[kind],
      root = new TransformNode(`owner-${kind}`, scene);
    root.position.set(
      site.x < 0 ? site.x + 1.1 : site.x - 1.1,
      0,
      site.z + 1.8,
    );
    const material = new StandardMaterial(`owner-${kind}-material`, scene);
    material.diffuseColor = Color3.FromHexString(
      ["#bb8051", "#63a48a", "#81a6c2"][i],
    );
    const counter = MeshBuilder.CreateBox(
      `owner-${kind}-counter`,
      { width: 1.1, height: 0.8, depth: 0.55 },
      scene,
    );
    counter.parent = root;
    counter.position.y = 0.4;
    counter.material = material;
    counter.isPickable = false;
    const equipment =
      kind === "laundry"
        ? MeshBuilder.CreateCylinder(
            "owner-washer",
            { diameter: 0.5, height: 0.5, tessellation: 12 },
            scene,
          )
        : MeshBuilder.CreateBox(
            `owner-${kind}-equipment`,
            { width: 0.45, height: 0.4, depth: 0.35 },
            scene,
          );
    equipment.parent = root;
    equipment.position.y = 1;
    equipment.material = material;
    equipment.isPickable = false;
    const orders = [0, 1, 2].map((n) => {
      const mesh = MeshBuilder.CreateBox(
        `owner-${kind}-order-${n}`,
        { size: 0.15 },
        scene,
      );
      mesh.parent = root;
      mesh.position.set(-0.35 + n * 0.25, 0.88, -0.2);
      mesh.material = material;
      mesh.isPickable = false;
      return mesh;
    });
    return { kind, root, equipment, orders, revision: -1 };
  });
  return () => {
    for (const g of groups) {
      const b = state.businesses?.[g.kind];
      const revision = b?.revision ?? 0;
      if (g.revision === revision) continue;
      g.revision = revision;
      g.root.setEnabled(!!b);
      g.equipment.setEnabled(!!b?.equipment);
      g.orders.forEach((mesh, i) =>
        mesh.setEnabled(!!b?.active && i < b.active.units),
      );
    }
  };
}
