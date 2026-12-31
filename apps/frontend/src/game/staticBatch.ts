import { Mesh } from "@babylonjs/core/Meshes/mesh";

/** Batch only authored opaque scenery. Colliders and interaction identities survive. */
export function batchStaticMeshes(meshes: Mesh[]): Mesh[] {
  const groups = new Map<string, Mesh[]>();
  const result: Mesh[] = [];
  for (const mesh of meshes) {
    if (
      mesh.parent ||
      mesh.checkCollisions ||
      mesh.metadata ||
      !mesh.material ||
      mesh.name === "rain-streaks" ||
      mesh.name === "warm-lamp-pool" ||
      mesh.material.needAlphaBlendingForMesh(mesh) ||
      mesh.skeleton ||
      mesh.morphTargetManager
    ) {
      result.push(mesh);
      continue;
    }
    // Spatial cells keep frustum culling useful instead of making one city-wide mesh.
    const key = `${mesh.material.uniqueId}:${Math.floor(mesh.position.x / 16)}:${Math.floor(mesh.position.z / 16)}`;
    const group = groups.get(key) ?? [];
    group.push(mesh);
    groups.set(key, group);
  }
  for (const group of groups.values()) {
    if (group.length < 2) {
      result.push(...group);
      continue;
    }
    const merged = Mesh.MergeMeshes(group, true, true);
    if (merged) {
      merged.name = `static-batch-${merged.uniqueId}`;
      merged.isPickable = false;
      result.push(merged);
    } else result.push(...group);
  }
  return result;
}
