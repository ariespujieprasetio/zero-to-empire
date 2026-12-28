import { Scene } from "@babylonjs/core/scene";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { pedestrian } from "@zte/game-core";
/** Original procedural street details. All meshes/materials owned by the scene. */
export function livingDistrict(scene: Scene) {
  const material = (name: string, color: string) => {
    const m = new StandardMaterial(name, scene);
    m.diffuseColor = Color3.FromHexString(color);
    m.specularColor = Color3.Black();
    return m;
  };
  const skin = material("pedestrian-skin", "#aa7754"),
    pants = material("pedestrian-trousers", "#283d45");
  const nodes: TransformNode[] = [];
  const legs: TransformNode[][] = [];
  for (let i = 0; i < 4; i++) {
    const root = new TransformNode(`pedestrian-${i}`, scene);
    nodes.push(root);
    const shirt = material(
      `pedestrian-shirt-${i}`,
      ["#b66d4b", "#558e83", "#d3b777", "#82929f"][i],
    );
    const body = MeshBuilder.CreateCapsule(
      "pedestrian-body",
      { height: 0.85, radius: 0.25, tessellation: 8, subdivisions: 1 },
      scene,
    );
    body.position.y = 1.1;
    body.material = shirt;
    body.parent = root;
    const head = MeshBuilder.CreateSphere(
      "pedestrian-head",
      { diameter: 0.38, segments: 8 },
      scene,
    );
    head.position.y = 1.7;
    head.material = skin;
    head.parent = root;
    const pair = [];
    for (const x of [-0.14, 0.14]) {
      const leg = MeshBuilder.CreateCapsule(
        "pedestrian-leg",
        { height: 0.8, radius: 0.1, tessellation: 6, subdivisions: 1 },
        scene,
      );
      leg.position.set(x, 0.4, 0);
      leg.material = pants;
      leg.parent = root;
      pair.push(leg);
    }
    legs.push(pair);
  }
  const grass = material("park-grass", "#587e51");
  const garden = MeshBuilder.CreateGround(
    "pocket-park",
    { width: 7, height: 6 },
    scene,
  );
  garden.position.set(-10, 0.06, -11);
  garden.material = grass;
  const stone = material("park-path", "#c8bc9b");
  const path = MeshBuilder.CreateGround(
    "park-path",
    { width: 6, height: 1.2 },
    scene,
  );
  path.position.set(-9, 0.08, -12);
  path.material = stone;
  const foliage = material("palm-fronds", "#4b7856"),
    bark = material("palm-bark", "#99805c");
  for (const z of [-14, -8]) {
    const trunk = MeshBuilder.CreateCylinder(
      "palm-trunk",
      { height: 4, diameterTop: 0.15, diameterBottom: 0.3, tessellation: 8 },
      scene,
    );
    trunk.position.set(-12, 2, z);
    trunk.material = bark;
    for (let i = 0; i < 7; i++) {
      const f = MeshBuilder.CreateSphere(
        "palm-frond",
        { diameter: 1, segments: 6 },
        scene,
      );
      f.scaling.set(0.4, 0.08, 2.4);
      f.rotation.y = (i * Math.PI * 2) / 7;
      f.position.set(
        -12 + Math.sin(f.rotation.y),
        4,
        z + Math.cos(f.rotation.y),
      );
      f.material = foliage;
    }
  }
  const glow = material("street-lamp-glow", "#ffdb8f");
  for (const z of [-18, 4, 23]) {
    const pool = MeshBuilder.CreateDisc(
      "warm-lamp-pool",
      { radius: 2.4, tessellation: 24 },
      scene,
    );
    pool.rotation.x = Math.PI / 2;
    pool.position.set(3.1, 0.14, z);
    pool.material = glow;
    pool.isPickable = false;
  }
  return (seconds: number) => {
    nodes.forEach((node, i) => {
      const p = pedestrian(seconds, i);
      node.setEnabled(p.active);
      node.position.set(p.x, 0, p.z);
      node.rotation.y = p.facing;
      legs[i].forEach(
        (leg, j) =>
          (leg.rotation.x = Math.sin(seconds * 5 + j * Math.PI) * 0.3),
      );
    });
    const night = Math.max(
      0,
      1 -
        Math.max(0, Math.sin(((seconds % 3600) / 3600 - 0.25) * Math.PI * 2)) *
          3,
    );
    glow.alpha = night * 0.13;
    glow.emissiveColor = new Color3(night * 0.9, night * 0.6, night * 0.2);
  };
}
