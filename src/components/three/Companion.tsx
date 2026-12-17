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

/** A parked or driving car beside the sedan. */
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
      </group>
      <Wheels model={model} parts={parts} materials={finishes.wheels} state={state} />
    </group>
  );
});
