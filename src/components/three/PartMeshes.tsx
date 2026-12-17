import type * as THREE from "three";

/** Solid paint goes first, so whatever it hides is never shaded. See-through paint goes last, over what it reveals. */
const order = (name: string, { transparent }: THREE.Material) => (name === "paint" ? (transparent ? 2 : -1) : name === "gloss" && transparent ? 1 : 0);

/** One mesh per material. */
export function PartMeshes({ parts, mats }: { parts: Record<string, THREE.BufferGeometry>; mats: Record<string, THREE.Material> }) {
  return Object.entries(parts).map(([name, g]) => <mesh key={name} geometry={g} material={mats[name]} renderOrder={order(name, mats[name])} />);
}
