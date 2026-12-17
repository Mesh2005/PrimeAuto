"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { MODELS, type CarParts, type ModelName } from "./carModels";

/** Hidden until the first frame has placed them, so a wheel never flashes at the origin. */
const NOWHERE = new THREE.Matrix4().makeScale(0, 0, 0);

type Props = {
  model: ModelName;
  parts: CarParts;
  materials: Record<string, THREE.Material>;
  /** metres driven, and how far the wheels are pulled out sideways */
  state: { travel: number; explode?: number };
};

/** All four wheels, rolling with the distance driven. Wheels that share a shape are drawn together. */
export function Wheels({ model, parts, materials, state }: Props) {
  const sets = useMemo(() => {
    const byPart = new Map<string, { x: number; y: number; z: number; side: number }[]>();
    for (const { part, ...at } of MODELS[model].wheels) {
      byPart.set(part, [...(byPart.get(part) ?? []), ...[1, -1].map((side) => ({ ...at, side }))]);
    }
    return [...byPart].map(([part, corners]) => ({ part, corners }));
  }, [model]);
  const meshes = useRef(new Map<string, THREE.InstancedMesh>());
  const place = useMemo(() => new THREE.Object3D(), []);
  const placed = useRef("");

  useFrame(() => {
    const out = (state.explode ?? 0) * 0.62;
    const key = `${state.travel},${out}`;
    if (placed.current === key) return;
    placed.current = key;
    for (const { part, corners } of sets) {
      corners.forEach(({ x, y, z, side }, i) => {
        place.position.set(x, y, side * (z + out));
        place.rotation.set(0, side > 0 ? 0 : Math.PI, (-state.travel / y) * side);
        place.updateMatrix();
        for (const finish in parts[part]) meshes.current.get(part + finish)?.setMatrixAt(i, place.matrix);
      });
      for (const finish in parts[part]) {
        const mesh = meshes.current.get(part + finish);
        if (mesh) mesh.instanceMatrix.needsUpdate = true;
      }
    }
  });

  return sets.flatMap(({ part, corners }) =>
    Object.entries(parts[part]).map(([finish, geometry]) => (
      <instancedMesh
        key={part + finish}
        ref={(mesh) => {
          if (!mesh) return void meshes.current.delete(part + finish);
          corners.forEach((_, i) => mesh.setMatrixAt(i, NOWHERE));
          meshes.current.set(part + finish, mesh);
          placed.current = "";
        }}
        args={[geometry, materials[finish], corners.length]}
        frustumCulled={false}
      />
    ))
  );
}
