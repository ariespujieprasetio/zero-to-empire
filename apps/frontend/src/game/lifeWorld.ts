import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import type { Scene } from "@babylonjs/core/scene";
import type { Mesh } from "@babylonjs/core/Meshes/mesh";
import { vehicleKinds, type VehicleKind, type GameState } from "@zte/game-core";
type Box = (
  name: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: string,
  solid?: boolean,
) => Mesh;
type Sign = (
  text: string,
  x: number,
  y: number,
  z: number,
  rotation: number,
  color: string,
) => void;
export function buildLifeDistrict(box: Box, sign: Sign) {
  box("bay-ground", 70, -0.2, 0, 55, 0.3, 56, "#a5ae8c");
  box("bay-sea", 95, -0.15, 0, 20, 0.15, 56, "#397f8c");
  box("bay-road", 70, 0, 0, 7, 0.1, 54, "#495556");
  for (const x of [65, 75])
    box("bay-pavement", x, 0.03, 0, 3, 0.14, 54, "#d1c6ad");
  for (let z = -24; z <= 24; z += 4)
    box("bay-road-mark", 70, 0.07, z, 0.1, 0.015, 2, "#e9d9a9");
  for (let x = 67; x < 74; x++)
    box("bay-crossing", x, 0.07, -10, 0.55, 0.02, 3, "#eae2ce");
  box("pier", 84, 0.05, -10, 18, 0.4, 5, "#ab8760");
  for (let x = 78; x <= 90; x += 3)
    for (const z of [-12.4, -7.6])
      box("pier-post", x, 0.6, z, 0.2, 1.3, 0.2, "#76634d", true);
  box("bay-house", 81, 2.5, -3, 7, 5, 8, "#d3c3a2", true);
  box("bay-roof", 81, 5.2, -3, 8, 0.5, 9, "#628582");
  for (const z of [-5, -1])
    for (const y of [1.4, 3.6])
      box("bay-window", 77.45, y, z, 0.04, 1.1, 1.2, "#42676b");
  sign("TELUK RANTING", 75, 2.5, -10, Math.PI / 2, "#f5e4bd");
  sign("RUMAH TELUK", 76.8, 2.2, -3, Math.PI / 2, "#f5e4bd");
  for (const z of [10, 20]) {
    box("bay-warehouse", 58, 2, z, 8, 4, 7, "#9cabac", true);
    box("bay-shed-roof", 58, 4.2, z, 9, 0.4, 8, "#a16f52");
    for (let i = 0; i < 3; i++)
      box("bay-cargo", 63, 0.6, z + i - 1, 0.7, 1.2, 0.7, "#b08a58", true);
  }
  box("bay-bench", 76, 0.5, 12, 1.6, 0.7, 0.6, "#a5825e", true);
  for (const z of [-20, 5, 20]) {
    box("bay-lamp", 74, 2, z, 0.15, 4, 0.15, "#51676a", true);
    box("bay-lamp-top", 74, 4, z, 0.6, 0.2, 0.5, "#e7c987");
  }
  // Enterable room, spatially isolated from both outdoor districts.
  box("home-floor", 140, -0.05, 0, 12, 0.2, 12, "#c5a17b");
  for (const x of [134, 146])
    box("home-wall", x, 1.5, 0, 0.2, 3, 12, "#eadac0", true);
  for (const z of [-6, 6])
    box("home-wall", 140, 1.5, z, 12, 3, 0.2, "#eadac0", true);
  box("home-bed", 143, 0.45, 3, 2, 0.8, 3, "#628e91", true);
  box("home-pillow", 143, 0.93, 4, 1.7, 0.16, 0.7, "#f3e6c9");
  box("home-sofa", 136, 0.65, 2, 1.3, 1.2, 3, "#b77758", true);
  box("home-table", 140, 0.5, 2, 1.5, 0.8, 1.2, "#8c6b50", true);
  box("home-cupboard", 144, 1.2, -3, 1.2, 2.4, 2.5, "#b29974", true);
  sign("RUMAH / HOME", 140, 2, 5.85, 0, "#f5e4bd");
}
export function lifeVehicles(scene: Scene, state: GameState) {
  const colors = ["#cd9c60", "#68a69b", "#9a6b54", "#6b88a4", "#c2bba1"];
  const tire = new StandardMaterial("vehicle-tire", scene);
  tire.diffuseColor = Color3.FromHexString("#283638");
  const glass = new StandardMaterial("vehicle-glass", scene);
  glass.diffuseColor = Color3.FromHexString("#567d88");
  function model(kind: VehicleKind, index: number) {
    const root = new TransformNode(`vehicle-${kind}-${index}`, scene),
      mat = new StandardMaterial(`vehicle-paint-${index}`, scene);
    mat.diffuseColor = Color3.FromHexString(colors[index % 5]);
    const bike = ["bicycle", "scooter", "motorcycle"].includes(kind),
      width = bike ? 0.35 : 1.4,
      length = kind === "van" ? 2.9 : bike ? 1.6 : 2.5;
    const body = MeshBuilder.CreateBox(
      "vehicle-body",
      { width, height: bike ? 0.35 : 0.55, depth: length },
      scene,
    );
    body.parent = root;
    body.position.y = 0.6;
    body.material = mat;
    const cabin = MeshBuilder.CreateBox(
      "vehicle-cabin",
      {
        width: bike ? 0.5 : 1.25,
        height: bike ? 0.18 : kind === "van" ? 1.1 : 0.7,
        depth: bike ? 0.55 : 1.4,
      },
      scene,
    );
    cabin.parent = root;
    cabin.position.y = bike ? 0.9 : 1.15;
    cabin.material = bike ? tire : glass;
    for (const z of [-length * 0.32, length * 0.32])
      for (const x of bike ? [0] : [-0.7, 0.7]) {
        const wheel = MeshBuilder.CreateCylinder(
          "vehicle-wheel",
          { diameter: bike ? 0.65 : 0.55, height: 0.18, tessellation: 10 },
          scene,
        );
        wheel.parent = root;
        wheel.position.set(x, 0.3, z);
        wheel.rotation.z = Math.PI / 2;
        wheel.material = tire;
      }
    for (const mesh of root.getChildMeshes()) mesh.isPickable = false;
    return root;
  }
  const owned = vehicleKinds.map((kind, i) => ({ kind, root: model(kind, i) }));
  const rider = new TransformNode("vehicle-rider", scene);
  const skin = new StandardMaterial("rider-skin", scene);
  skin.diffuseColor = Color3.FromHexString(
    state.avatar?.skin === "deep" ? "#805b43" : "#b4825b",
  );
  const torso = MeshBuilder.CreateCapsule(
    "rider-torso",
    { height: 0.7, radius: 0.22, tessellation: 8 },
    scene,
  );
  torso.parent = rider;
  torso.position.y = 1.2;
  torso.material = glass;
  const head = MeshBuilder.CreateSphere(
    "rider-head",
    { diameter: 0.38, segments: 8 },
    scene,
  );
  head.parent = rider;
  head.position.y = 1.72;
  head.material = skin;
  for (const x of [-0.25, 0.25]) {
    const leg = MeshBuilder.CreateBox(
      "rider-leg",
      { width: 0.16, height: 0.55, depth: 0.2 },
      scene,
    );
    leg.parent = rider;
    leg.position.set(x, 0.7, 0.15);
    leg.material = tire;
    const arm = MeshBuilder.CreateBox(
      "rider-arm",
      { width: 0.14, height: 0.14, depth: 0.6 },
      scene,
    );
    arm.parent = rider;
    arm.position.set(x, 1.35, 0.25);
    arm.material = glass;
  }
  const traffic = [0, 1].map((i) => ({
    root: model("car", i + 5),
    x: i ? 71.8 : 68.2,
    z: i ? 20 : -20,
    direction: i ? -1 : 1,
  }));
  const family = [0, 1].map((i) => {
    const body = MeshBuilder.CreateCapsule(
      `household-${i}`,
      { height: i ? 1 : 1.65, radius: i ? 0.2 : 0.3, tessellation: 8 },
      scene,
    );
    const root = new TransformNode(`household-root-${i}`, scene);
    body.parent = root;
    body.position.y = i ? 0.5 : 0.825;
    body.material = glass;
    root.position.set(138 + i * 3, 0, 1);
    return root;
  });
  const enabled = (root: TransformNode, value: boolean) => {
    if (root.isEnabled(false) !== value) root.setEnabled(value);
  };
  const move = (root: TransformNode, x: number, z: number, heading: number) => {
    if (root.position.x !== x || root.position.z !== z)
      root.position.set(x, 0, z);
    if (root.rotation.y !== heading) root.rotation.y = heading;
  };
  return {
    blocked: (x: number, z: number, radius: number) =>
      (x > 85 - radius &&
        x < 110 &&
        (z < -12 + radius || z > -8 - radius || x > 92 - radius)) ||
      traffic.some(
        (v) =>
          Math.abs(x - v.x) < radius + 0.8 && Math.abs(z - v.z) < radius + 1.5,
      ),
    update: (dt: number, first: boolean) => {
      const p = state.progression;
      const driven = p?.driving ? p.vehicles[p.driving] : null;
      enabled(
        rider,
        !!driven &&
          !first &&
          !!p?.driving &&
          ["bicycle", "scooter", "motorcycle"].includes(p.driving),
      );
      if (driven) {
        move(rider, driven.x, driven.z, driven.heading);
      }
      for (const v of owned) {
        const data = p?.vehicles[v.kind];
        enabled(v.root, !!data && data.region === p?.region);
        if (data) {
          move(v.root, data.x, data.z, data.heading);
        }
      }
      for (const v of traffic) {
        enabled(v.root, p?.region === "harbor");
        if (p?.region !== "harbor") continue;
        if (Math.hypot(v.x - state.position.x, v.z - state.position.z) > 4)
          v.z += v.direction * dt * 2;
        if (Math.abs(v.z) > 23) {
          v.z = Math.sign(v.z) * 23;
          v.direction *= -1;
        }
        v.root.position.set(v.x, 0, v.z);
        v.root.rotation.y = v.direction > 0 ? 0 : Math.PI;
      }
      enabled(family[0], p?.region === "home" && !!p?.partner?.married);
      enabled(family[1], p?.region === "home" && !!p?.child);
    },
  };
}
