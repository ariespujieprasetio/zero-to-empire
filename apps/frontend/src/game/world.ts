import { PBRMaterial } from "@babylonjs/core/Materials/PBR/pbrMaterial";
import { ShadowGenerator } from "@babylonjs/core/Lights/Shadows/shadowGenerator";
import "@babylonjs/core/Lights/Shadows/shadowGeneratorSceneComponent";
import { livingDistrict } from "./livingDistrict";
import { buildLifeDistrict, lifeVehicles } from "./lifeWorld";
import {
  driveVehicle,
  isDriving,
  regionBounds,
  progressionCommand,
  progression,
} from "@zte/game-core";
import { followHeading, keyboardMovementYaw } from "./cameraFollow";
import { businessWorld } from "./businessWorld";
import { batchStaticMeshes } from "./staticBatch";
import { materialQualitySwitcher } from "./materialQuality";
import {
  DISTRICT,
  weatherAt,
  type Venue,
  movementSpeed,
  type Pace,
} from "@zte/game-core";
import { Engine } from "@babylonjs/core/Engines/engine";
import { Scene } from "@babylonjs/core/scene";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Color3, Color4 } from "@babylonjs/core/Maths/math.color";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { DynamicTexture } from "@babylonjs/core/Materials/Textures/dynamicTexture";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { DirectionalLight } from "@babylonjs/core/Lights/directionalLight";
import { UniversalCamera } from "@babylonjs/core/Cameras/universalCamera";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { Ray } from "@babylonjs/core/Culling/ray";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import "@babylonjs/core/Culling/ray";
import { advance, FixedClock, type GameState } from "../domain/game";

export type Place = Venue;
export const places = DISTRICT;
export class World {
  engine: Engine;
  scene: Scene;
  camera: UniversalCamera;
  player: TransformNode;
  first = false;
  pace: Pace = "run";
  private shadows?: ShadowGenerator;
  private animateDistrict: (seconds: number) => void = () => {};
  private animateBusinesses: () => void = () => {};
  private lifeScene?: ReturnType<typeof lifeVehicles>;
  keys = new Set<string>();
  joystick = { x: 0, y: 0 };
  yaw = 0;
  private movementYaw = 0;
  private previousWalkKeys = "";
  private lookGrace = 0;
  pitch = 0.18;
  paused = true;
  disposed = false;
  private clock = new FixedClock();
  private mats = new Map<string, PBRMaterial>();
  private solids: { x: number; z: number; w: number; d: number }[] = [];
  private targets: Mesh[] = [];
  private annexVisuals: { x: number; z: number; meshes: Mesh[] }[] = [];
  private visualBudgetElapsed = 1;
  private switchMaterials?: (low: boolean) => void;
  private limbs: Mesh[] = [];
  private gait = 0;
  private elapsed = 0;
  private drag: { x: number; y: number } | null = null;
  private cleanups: (() => void)[] = [];
  constructor(
    private canvas: HTMLCanvasElement,
    public state: GameState,
    private update: () => void,
    private near: (p: Place | null) => void,
    private fail: () => void,
  ) {
    this.engine = new Engine(canvas, true, {
      preserveDrawingBuffer: true,
      stencil: true,
    });
    this.scene = new Scene(this.engine);
    // Input uses explicit camera/interaction rays; pointer-move scene picking is redundant.
    this.scene.skipPointerMovePicking = true;
    this.scene.skipPointerDownPicking = true;
    this.scene.skipPointerUpPicking = true;
    this.scene.clearColor = new Color4(0.66, 0.8, 0.81, 1);
    this.scene.collisionsEnabled = true;
    this.scene.fogMode = Scene.FOGMODE_EXP2;
    this.scene.fogDensity = 0.009;
    this.scene.fogColor = new Color3(0.66, 0.8, 0.81);
    const sky = new HemisphericLight("sky", new Vector3(0, 1, 0), this.scene);
    sky.intensity = 0.85;
    sky.groundColor = Color3.FromHexString("#8c7863");
    const sun = new DirectionalLight(
      "sun",
      new Vector3(-0.5, -1, 0.4),
      this.scene,
    );
    sun.intensity = 1.3;
    this.camera = new UniversalCamera(
      "camera",
      new Vector3(0, 4, -17),
      this.scene,
    );
    this.camera.minZ = 0.15;
    this.camera.fov = 0.9;
    this.camera.inputs.clear();
    sun.position.set(15, 25, -12);
    this.build();
    buildLifeDistrict(this.box.bind(this), this.sign.bind(this));
    this.lifeScene = lifeVehicles(this.scene, this.state);
    this.animateDistrict = livingDistrict(this.scene, this.state);
    this.animateBusinesses = businessWorld(this.scene, this.state);
    const annexMeshes = new Set(
      this.annexVisuals.flatMap((group) => group.meshes),
    );
    batchStaticMeshes(
      (this.scene.meshes as Mesh[]).filter((mesh) => !annexMeshes.has(mesh)),
    );
    // Each annex retains independent distance visibility and its original colliders.
    for (const group of this.annexVisuals)
      group.meshes = batchStaticMeshes(group.meshes);
    this.scene.meshes.forEach((mesh) => {
      if (!mesh.parent && mesh.name !== "rain-streaks")
        mesh.freezeWorldMatrix();
    });
    this.player = new TransformNode("adult-player", this.scene);
    this.box(
      "shirt",
      0,
      1.1,
      0,
      0.65,
      0.8,
      0.36,
      state.appearance === "teal" ? "#267f7c" : "#ba684a",
    ).parent = this.player;
    const head = MeshBuilder.CreateSphere(
      "head",
      { diameter: 0.42, segments: 10 },
      this.scene,
    );
    head.position.y = 1.75;
    head.material = this.material(
      state.avatar?.skin === "deep" ? "#754b36" : "#bc865f",
    );
    head.parent = this.player;
    const hair = this.box("hair", 0, 1.91, -0.02, 0.39, 0.15, 0.37, "#263333");
    hair.parent = this.player;
    if (state.avatar?.hair === "long") {
      hair.scaling.y = 3;
      hair.position.y = 1.7;
      hair.position.z = -0.13;
    }
    for (const x of [-0.43, 0.43]) {
      const arm = this.box(
        "sleeve",
        x,
        1.1,
        0,
        0.18,
        0.65,
        0.23,
        state.appearance === "teal" ? "#267f7c" : "#ba684a",
      );
      arm.parent = this.player;
      this.limbs.push(arm);
    }
    for (const x of [-0.18, 0.18]) {
      const leg = this.box("trouser", x, 0.4, 0, 0.23, 0.75, 0.25, "#273d48");
      leg.parent = this.player;
      this.limbs.push(leg);
    }
    this.player.position.set(state.position.x, 0, state.position.z);
    if (this.blocked(state.position.x, state.position.z))
      this.recoverPosition();
    this.shadows = new ShadowGenerator(512, sun);
    this.shadows.usePoissonSampling = true;
    this.scene.meshes.forEach((m) => {
      m.receiveShadows = true;
      if (m.checkCollisions || m.parent === this.player)
        this.shadows?.addShadowCaster(m);
    });
    this.listen(window, "keydown", (e) => {
      const k = e as KeyboardEvent;
      if ((k.target as HTMLElement).matches("input,select,textarea")) return;
      this.keys.add(k.key.toLowerCase());
      if (["Tab", " ", "ArrowUp", "ArrowDown"].includes(k.key))
        k.preventDefault();
    });
    this.listen(window, "keyup", (e) =>
      this.keys.delete((e as KeyboardEvent).key.toLowerCase()),
    );
    this.listen(window, "blur", () => this.clearInput());
    this.listen(document, "visibilitychange", () => this.clearInput());
    this.listen(canvas, "pointerdown", (e) => {
      const p = e as PointerEvent;
      this.drag = { x: p.clientX, y: p.clientY };
      canvas.setPointerCapture(p.pointerId);
    });
    this.listen(canvas, "pointerup", () => {
      this.drag = null;
    });
    this.listen(canvas, "pointercancel", () => {
      this.drag = null;
    });
    this.listen(canvas, "pointermove", (e) => {
      if (this.paused) return;
      const p = e as PointerEvent;
      const locked = document.pointerLockElement === canvas;
      if (!locked && !this.drag) return;
      const dx = locked ? p.movementX : p.clientX - this.drag!.x;
      const dy = locked ? p.movementY : p.clientY - this.drag!.y;
      this.yaw += dx * 0.004 * state.settings.sensitivity;
      this.movementYaw = this.yaw;
      this.lookGrace = 1.5;
      this.pitch = Math.max(
        -0.6,
        Math.min(
          0.9,
          this.pitch + dy * 0.003 * (state.settings.invert ? -1 : 1),
        ),
      );
      this.drag = { x: p.clientX, y: p.clientY };
    });
    this.listen(window, "resize", () => this.engine.resize());
    this.applyQuality();
    this.engine.runRenderLoop(() => {
      try {
        this.frame(sky, sun);
        this.scene.render();
      } catch {
        this.engine.stopRenderLoop();
        fail();
      }
    });
  }
  private listen(target: EventTarget, type: string, fn: EventListener) {
    target.addEventListener(type, fn);
    this.cleanups.push(() => target.removeEventListener(type, fn));
  }
  private material(color: string) {
    if (this.mats.has(color)) return this.mats.get(color)!;
    const m = new PBRMaterial(color, this.scene);
    m.albedoColor = Color3.FromHexString(color);
    m.metallic = 0;
    m.roughness = 0.88;
    m.directIntensity = 1;
    m.environmentIntensity = 0.45;
    const tex = new DynamicTexture(
      "surface-" + color,
      { width: 64, height: 64 },
      this.scene,
      false,
    );
    const ctx = tex.getContext();
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 64, 64);
    for (let i = 0; i < 350; i++) {
      ctx.fillStyle = i % 2 ? "#ffffff0b" : "#0000000c";
      ctx.fillRect((i * 37) % 64, (i * 19 + Math.floor(i / 64) * 7) % 64, 1, 2);
    }
    tex.update(false);
    tex.uScale = 3;
    tex.vScale = 3;
    m.albedoTexture = tex;
    this.mats.set(color, m);
    return m;
  }
  private box(
    name: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
    solid = false,
  ) {
    const rounded = ["shirt", "sleeve", "trouser", "hair"].includes(name);
    const m = rounded
      ? MeshBuilder.CreateCapsule(
          name,
          {
            height: h,
            radius: Math.min(w, h) / 2,
            tessellation: 10,
            subdivisions: 1,
          },
          this.scene,
        )
      : MeshBuilder.CreateBox(
          name,
          { width: w, height: h, depth: d },
          this.scene,
        );
    if (rounded) {
      const diameter = Math.min(w, h);
      m.scaling.x = w / diameter;
      m.scaling.z = d / diameter;
    }
    m.position.set(x, y, z);
    m.material = this.material(color);
    if (solid) {
      this.solids.push({ x, z, w, d });
      m.checkCollisions = true;
    }
    return m;
  }
  private build() {
    this.box("earth", 0, -0.2, 0, 64, 0.3, 64, "#8d9c76");
    this.box("asphalt", 0, -0.015, 0, 7, 0.1, 58, "#495556");
    for (const x of [-4.5, 4.5]) {
      this.box("sidewalk", x, 0.03, 0, 2, 0.18, 58, "#c9bd9e");
      for (let z = -27; z < 29; z += 2)
        this.box("paving-joint", x, 0.125, z, 1.95, 0.012, 0.025, "#a49982");
    }
    for (let z = -26; z < 29; z += 4)
      this.box("road-stripe", 0, 0.045, z, 0.1, 0.02, 1.8, "#ede1af");
    this.buildAnnex();
    this.building("sela", -10, -2, 8, 8, "#d1ab81", "#9a5741");
    this.building("kos", 10, -8, 8, 9, "#a9b5a0", "#526e64");
    this.building("store", 10, -21, 8, 6, "#b8c7aa", "#657b70");
    this.sign("TOKO RUKUN", 5.91, 3.5, -21, Math.PI / 2, "#f3dec0");
    this.sign("WARUNG PAGI", -5.91, 3.5, 10, -Math.PI / 2, "#f3dec0");
    this.sign("TAMAN SORE", -6, 2.2, -12, -Math.PI / 2, "#f3dec0");
    this.building("depot", 10, 17, 8, 8, "#c2ac7f", "#556f75");
    this.sign("SELA / KEDAI KOPI", -5.91, 3.5, -3, -Math.PI / 2, "#f3dec0");
    this.sign("KOS TEDUH", 5.91, 3.5, -8, Math.PI / 2, "#d2e1c6");
    this.sign("RANTING / DEPOT", 5.91, 3.5, 17, Math.PI / 2, "#f3dec0");
    // Authored coffee frontage: timber slats, striped canopy and tropical planters.
    for (let z = -5.5; z < 1; z += 0.28)
      this.box("timber-slat", -5.94, 0.9, z, 0.08, 1.6, 0.09, "#8e6549");
    for (let z = -4.7; z < -1.3; z += 0.5)
      this.box("canopy-stripe", -6.2, 3.0, z, 3.3, 0.04, 0.22, "#f4debb");
    for (const z of [-6, 1]) {
      const pot = MeshBuilder.CreateCylinder(
        "terracotta-pot",
        {
          height: 0.65,
          diameterTop: 0.8,
          diameterBottom: 0.5,
          tessellation: 10,
        },
        this.scene,
      );
      pot.position.set(-5, 0.4, z);
      pot.material = this.material("#b77752");
      for (let i = 0; i < 5; i++) {
        const leaf = MeshBuilder.CreateSphere(
          "broad-leaf",
          { diameter: 1, segments: 6 },
          this.scene,
        );
        leaf.scaling.set(0.22, 1, 0.45);
        leaf.position.set(-5 + Math.sin(i) * 0.2, 1, z + Math.cos(i) * 0.2);
        leaf.rotation.z = Math.sin(i) * 0.5;
        leaf.material = this.material("#4e805c");
      }
    }
    for (const z of [-15, 8, 23]) {
      this.box("street-tree", -4.7, 1.7, z, 0.22, 3.4, 0.22, "#7b6851");
      const crown = MeshBuilder.CreateSphere(
        "street-canopy",
        { diameter: 3, segments: 8 },
        this.scene,
      );
      crown.scaling.y = 0.55;
      crown.position.set(-4.7, 3.6, z);
      crown.material = this.material("#597f55");
    }
    // Keep the north connector at z=26 clear of this legacy decorative house.
    for (const z of [12, 22, -20])
      this.building(
        "house",
        -11,
        z,
        7,
        6,
        z === 12 ? "#a4b8b6" : "#d2c6ac",
        "#9d6a50",
      );
    for (const [id, p] of Object.entries(places)) {
      const visualStart = this.scene.meshes.length;
      this.box(
        "awning",
        p.x + (p.x < 0 ? -1.2 : 1.2),
        2.9,
        p.z,
        3.3,
        0.15,
        3.5,
        p.color,
      );
      const counter = this.box(id, p.x, 0.65, p.z, 1, 1.3, 1.5, p.color, true);
      counter.metadata = { place: id };
      this.targets.push(counter);
      const marker = MeshBuilder.CreateTorus(
        `marker-${id}`,
        { diameter: 1.3, thickness: 0.08, tessellation: 24 },
        this.scene,
      );
      marker.position.set(p.x, 0.2, p.z - 1.5);
      marker.material = this.material("#f8d684");
      const npc = this.box(
        "adult-npc",
        p.x + (p.x < 0 ? -0.8 : 0.8),
        1.1,
        p.z,
        0.55,
        0.9,
        0.4,
        "#f1e3c8",
      );
      const h = MeshBuilder.CreateSphere(
        "npc-head",
        { diameter: 0.4, segments: 8 },
        this.scene,
      );
      h.position.set(npc.position.x, 1.8, p.z);
      h.material = this.material("#ab7657");
      if (Math.abs(p.x) > 20)
        this.annexVisuals
          .find((g) => g.x === p.x && g.z === p.z)
          ?.meshes.push(...(this.scene.meshes.slice(visualStart) as Mesh[]));
    }
    for (let z = -24; z < 29; z += 9)
      for (const x of [-17, 17]) {
        this.box("trunk", x, 1.6, z, 0.3, 3.2, 0.3, "#786c4c");
        for (let i = 0; i < 3; i++) {
          const crown = MeshBuilder.CreateSphere(
            "tropical-canopy",
            { diameter: 3.5 - i * 0.6, segments: 8 },
            this.scene,
          );
          crown.scaling.y = 0.55;
          crown.position.set(x + (i - 1) * 0.45, 3 + i * 0.7, z);
          crown.material = this.material(i % 2 ? "#658c5b" : "#477655");
        }
      }
    for (const z of [-18, 4, 23]) {
      this.box("lamp", 3.7, 2.4, z, 0.12, 4.8, 0.12, "#354849");
      this.box("lantern", 3.7, 4.8, z, 0.5, 0.2, 0.5, "#f6dfa0");
      this.box("bench", -4.8, 0.5, z, 1.1, 0.15, 2, "#8c654a");
    }
    for (let i = 0; i < 9; i++) {
      this.box("planter", -6, 0.25, 4 + i * 0.5, 0.4, 0.5, 0.4, "#a76d4d");
    }
    for (const x of [-28, 28])
      this.box("boundary", x, 1, 0, 0.5, 2, 58, "#748773", true);
    for (const z of [-28, 28])
      this.box("boundary", 0, 1, z, 56, 2, 0.5, "#748773", true);
  }
  syncPosition() {
    this.player.position.x = this.state.position.x;
    this.player.position.z = this.state.position.z;
    this.clearInput();
  }
  private buildAnnex() {
    for (const x of [-19.5, 19.5])
      this.box("outer-lane", x, 0.03, 0, 3, 0.1, 53, "#b5aa8f");
    for (const z of [-26, 26])
      this.box("cross-lane", 0, 0.03, z, 41, 0.1, 2, "#b5aa8f");
    for (const [id, d] of Object.entries(DISTRICT)) {
      if (Math.abs(d.x) < 20) continue;
      const visualStart = this.scene.meshes.length;
      const side = Math.sign(d.x);
      this.building(id, d.x + side * 2.5, d.z, 3.5, 5, d.color, "#526e64");
      this.sign(
        d.id.toUpperCase(),
        d.x + side * 0.8,
        3.3,
        d.z,
        (side * Math.PI) / 2,
        "#f3dec0",
      );
      this.annexVisuals.push({
        x: d.x,
        z: d.z,
        meshes: this.scene.meshes.slice(visualStart) as Mesh[],
      });
    }
  }
  private sign(
    text: string,
    x: number,
    y: number,
    z: number,
    rotation: number,
    color: string,
  ) {
    const tex = new DynamicTexture(
      text,
      { width: 1024, height: 256 },
      this.scene,
      false,
    );
    tex.drawText(
      text,
      null,
      156,
      "bold 70px sans-serif",
      color,
      "#183b38",
      true,
    );
    const material = new StandardMaterial(text, this.scene);
    material.diffuseTexture = tex;
    material.emissiveColor = new Color3(0.15, 0.15, 0.15);
    material.backFaceCulling = false;
    const sign = MeshBuilder.CreatePlane(
      text,
      { width: 4.4, height: 1.1 },
      this.scene,
    );
    sign.position.set(x, y, z);
    sign.rotation.y = rotation;
    sign.material = material;
  }
  private building(
    name: string,
    x: number,
    z: number,
    w: number,
    d: number,
    color: string,
    roof: string,
  ) {
    this.box(name, x, 2, z, w, 4, d, color, true);
    const r = this.box("roof", x, 4.3, z, w + 1, 0.35, d + 1, roof);
    r.rotation.z = x < 0 ? -0.08 : 0.08;
    for (let offset = -2; offset <= 2; offset += 2) {
      this.box(
        "window-frame",
        x + (x < 0 ? w / 2 + 0.02 : -w / 2 - 0.02),
        2.3,
        z + offset,
        0.08,
        1.4,
        1.2,
        "#ece0c6",
      );
      this.box(
        "window-glass",
        x + (x < 0 ? w / 2 + 0.07 : -w / 2 - 0.07),
        2.3,
        z + offset,
        0.06,
        1.15,
        0.95,
        "#42676b",
      );
    }
    this.box("foundation", x, 0.15, z, w + 0.25, 0.3, d + 0.25, "#807f70");
  }
  clearInput() {
    this.keys.clear();
    this.joystick = { x: 0, y: 0 };
    this.drag = null;
  }
  setPaused(value: boolean) {
    this.paused = value;
    this.clearInput();
    if (value && document.pointerLockElement) void document.exitPointerLock();
  }
  recoverPosition() {
    progressionCommand(this.state, progression(this.state).revision, {
      type: "recover",
    });
    this.player.position.set(this.state.position.x, 0, this.state.position.z);
    this.clearInput();
  }
  applyQuality() {
    this.switchMaterials ??= materialQualitySwitcher(this.scene);
    this.switchMaterials(this.state.settings.quality === "low");
    this.scene.shadowsEnabled = this.state.settings.quality !== "low";
    const map = this.shadows?.getShadowMap();
    if (map) map.resize(this.state.settings.quality === "high" ? 1024 : 512);
    this.engine.setHardwareScalingLevel(
      this.state.settings.quality === "low"
        ? 1.8
        : this.state.settings.quality === "medium"
          ? 1.25
          : 1,
    );
  }
  toggleCamera() {
    this.first = !this.first;
    this.player.setEnabled(!this.first);
  }
  private blocked(x: number, z: number, radius = 0.32) {
    return (
      !!this.lifeScene?.blocked(x, z, radius) ||
      this.solids.some(
        (b) =>
          Math.abs(x - b.x) < b.w / 2 + radius &&
          Math.abs(z - b.z) < b.d / 2 + radius,
      )
    );
  }
  private frame(sky: HemisphericLight, sun: DirectionalLight) {
    const rawDelta = this.engine.getDeltaTime() / 1000;
    const dt = Math.min(rawDelta, 0.05);
    this.visualBudgetElapsed += dt;
    if (this.visualBudgetElapsed >= 0.5) {
      this.visualBudgetElapsed = 0;
      const radius =
        this.state.settings.quality === "low"
          ? 18
          : this.state.settings.quality === "medium"
            ? 28
            : 100;
      for (const group of this.annexVisuals) {
        const visible =
          Math.hypot(
            group.x - this.state.position.x,
            group.z - this.state.position.z,
          ) < radius;
        group.meshes.forEach((mesh) => mesh.setEnabled(visible));
      }
    }
    const paused = this.paused || document.hidden;
    this.clock.update(rawDelta, paused, () => advance(this.state, 0.1));
    if (!paused) {
      this.lookGrace = Math.max(0, this.lookGrace - dt);
      const turn = Number(this.keys.has("e")) - Number(this.keys.has("q"));
      if (turn) {
        this.yaw += turn * 1.6 * dt * this.state.settings.sensitivity;
        this.movementYaw = this.yaw;
        this.lookGrace = 1.5;
      }
      const freeLook =
        this.first ||
        this.state.settings.cameraFollow === false ||
        this.state.settings.reducedMotion ||
        document.pointerLockElement === this.canvas;
      if (freeLook) this.movementYaw = this.yaw;
      const walkKeys = [this.state.settings.forward, "s", "a", "d"]
        .filter((key) => this.keys.has(key))
        .join(",");
      if (!isDriving(this.state)) {
        this.movementYaw = keyboardMovementYaw(
          this.movementYaw,
          this.yaw,
          this.previousWalkKeys,
          walkKeys,
        );
      }
      this.previousWalkKeys = walkKeys;
      let x =
        (this.keys.has("d") ? 1 : 0) -
        (this.keys.has("a") ? 1 : 0) +
        this.joystick.x;
      let z =
        (this.keys.has(this.state.settings.forward) ? 1 : 0) -
        (this.keys.has("s") ? 1 : 0) -
        this.joystick.y;
      const len = Math.hypot(x, z);
      if (len > 1) {
        x /= len;
        z /= len;
      }
      const pace = this.keys.has("shift")
        ? "sprint"
        : this.keys.has("control")
          ? "walk"
          : this.pace;
      const speed = movementSpeed(this.state, pace) * dt;
      if (
        !isDriving(this.state) &&
        len > 0.05 &&
        pace === "sprint" &&
        this.state.energy >= 15
      )
        this.state.energy = Math.max(0, this.state.energy - dt * 0.8);
      // Auto-follow must never feed its rotation back into the movement vector.
      const dx =
        (x * Math.cos(this.movementYaw) + z * Math.sin(this.movementYaw)) *
        speed;
      const dz =
        (z * Math.cos(this.movementYaw) - x * Math.sin(this.movementYaw)) *
        speed;
      const p = this.player.position;
      const oldX = p.x,
        oldZ = p.z;
      if (isDriving(this.state)) {
        driveVehicle(
          this.state,
          z,
          x,
          dt,
          (x, z, r) => this.blocked(x, z, r),
          this.keys.has(" "),
        );
        p.x = this.state.position.x;
        p.z = this.state.position.z;
      } else {
        if (!this.blocked(p.x + dx, p.z)) p.x += dx;
        if (!this.blocked(p.x, p.z + dz)) p.z += dz;
      }
      const bounds = regionBounds(this.state);
      p.x = Math.max(bounds.minX, Math.min(bounds.maxX, p.x));
      p.z = Math.max(bounds.minZ, Math.min(bounds.maxZ, p.z));
      if (len > 0.05) this.player.rotation.y = Math.atan2(dx, dz);
      if (
        !freeLook &&
        !this.drag &&
        this.lookGrace === 0 &&
        Math.hypot(p.x - oldX, p.z - oldZ) > 0.0001
      ) {
        this.yaw = followHeading(
          this.yaw,
          Math.atan2(p.x - oldX, p.z - oldZ),
          dt,
        );
      }
      this.gait += dt * 9;
      this.limbs.forEach((limb, i) => {
        limb.rotation.x =
          len > 0.05 ? Math.sin(this.gait + (i % 2) * Math.PI) * 0.35 : 0;
      });
      this.player.scaling.y =
        len > 0.05 || this.state.settings.reducedMotion
          ? 1
          : 1 + Math.sin(this.state.seconds * 2) * 0.003;
      this.state.position = { x: p.x, z: p.z };
    }
    this.animateDistrict(this.state.seconds);
    this.animateBusinesses();
    this.lifeScene?.update(paused ? 0 : dt, this.first);
    this.player.setEnabled(!this.first && !isDriving(this.state));
    const target = this.player.position.add(new Vector3(0, 1.5, 0));
    const direction = new Vector3(
      Math.sin(this.yaw) * Math.cos(this.pitch),
      -Math.sin(this.pitch),
      Math.cos(this.yaw) * Math.cos(this.pitch),
    );
    if (this.first) {
      this.camera.position.copyFrom(target);
      this.camera.setTarget(target.add(direction));
    } else {
      const behind = direction.scale(-5.7);
      const hit = this.scene.pickWithRay(
        new Ray(target, behind.normalizeToNew(), 5.7),
        (m) => m.checkCollisions,
      );
      const distance = hit?.hit ? Math.max(0.5, hit.distance - 0.3) : 5.7;
      this.camera.position.copyFrom(
        target.add(behind.normalizeToNew().scale(distance)),
      );
      this.camera.setTarget(target);
    }
    this.elapsed += dt;
    if (this.elapsed > 0.15) {
      this.elapsed = 0;
      let found: Place | null = null;
      for (const mesh of this.targets) {
        const delta = mesh.position.subtract(this.player.position);
        delta.y = 0;
        if (delta.length() < 2.8) {
          const origin = this.player.position.add(new Vector3(0, 0.7, 0));
          const dir = mesh.position.subtract(origin);
          const pick = this.scene.pickWithRay(
            new Ray(origin, dir.normalizeToNew(), 2.8),
            (m) => m.checkCollisions,
          );
          if (pick?.pickedMesh === mesh) found = mesh.metadata.place;
        }
      }
      this.near(found);
      this.update();
    }
    const daylight = Math.max(
      0.15,
      Math.sin(((this.state.seconds % 3600) / 3600 - 0.25) * Math.PI * 2),
    );
    const weather = weatherAt(this.state.seconds);
    const cloud = weather === "rain" ? 0.55 : weather === "overcast" ? 0.78 : 1;
    this.scene.fogDensity = weather === "rain" ? 0.016 : 0.009;
    sky.intensity = (0.3 + daylight * 0.6) * cloud;
    sun.intensity = daylight * 1.2 * cloud;
    this.scene.clearColor = new Color4(
      0.08 + daylight * 0.58 * cloud,
      0.12 + daylight * 0.68 * cloud,
      0.2 + daylight * 0.61 * cloud,
      1,
    );
    this.scene.fogColor = new Color3(
      this.scene.clearColor.r,
      this.scene.clearColor.g,
      this.scene.clearColor.b,
    );
  }
  dispose() {
    this.disposed = true;
    this.cleanups.forEach((f) => f());
    this.engine.stopRenderLoop();
    this.scene.dispose();
    this.engine.dispose();
  }
}
