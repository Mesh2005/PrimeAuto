"use client";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { createFinishes } from "./carMaterials";
import { MODELS, shadowOf, useCarParts, type ModelName } from "./carModels";
import { FloorShadow } from "./FloorShadow";
import { PartMeshes } from "./PartMeshes";
import { Wheels } from "./Wheels";

export type CompanionState = { lamps: number; travel: number; pitch: number };

/** A parked or driving car beside the sports car. */
export const Companion = memo(function Companion({ model, paint, state }: { model: ModelName; paint: string; state: CompanionState }) {
  const parts = useCarParts(model);
  const [firstPaint] = useState(paint);
  const finishes = useMemo(() => createFinishes(firstPaint), [firstPaint]);
  useEffect(() => () => finishes.dispose(), [finishes]);
  const shadow = useMemo(() => shadowOf(MODELS[model]), [model]);
  const shell = useRef<THREE.Group>(null);

  useFrame((_, dt) => {
    finishes.repaint(paint, dt);
    finishes.setLamps(state.lamps);
    if (shell.current) shell.current.rotation.z = state.pitch;
  });

  return (
    <group>
      <FloorShadow blobs={shadow} size={[5.8, 3]} />
      <group ref={shell}>
        <PartMeshes parts={parts.body} mats={finishes.shell} />
        {MODELS[model].plates.map(({ x, y, w, tilt = 0 }) => (
          <mesh key={x} material={finishes.plates} position={[x, y, 0]} rotation={[0, (Math.sign(x) * Math.PI) / 2, tilt, "ZYX"]}><planeGeometry args={[w, w * 0.22]} /></mesh>
        ))}
      </group>
      <Wheels model={model} parts={parts} materials={finishes.wheels} state={state} />
    </group>
  );
});
