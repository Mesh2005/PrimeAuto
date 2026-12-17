"use client";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { createFinishes } from "./carMaterials";
import { MODELS, preloadCars, shadowOf, useCarParts } from "./carModels";
import { buildChassis, buildEngine, buildInterior } from "./carParts";
import { screenTexture } from "./carTextures";
import { FloorShadow } from "./FloorShadow";
import { PartMeshes } from "./PartMeshes";
import { Wheels } from "./Wheels";

export type CarState = {
  /** 0 = fully painted, 1 = fully a line drawing */
  xray: number;
  /** 0 = assembled, 1 = parts pulled apart */
  explode: number;
  /** 0 = lamps off, 1 = on */
  lamps: number;
  /** metres driven, which turns the wheels */
  travel: number;
  /** body lean over the wheels in radians, nose down below 0 */
  pitch?: number;
};

preloadCars("lamborghini");
const SHADOW = shadowOf(MODELS.lamborghini);
const ENGINE: [number, number, number] = [-1.02, 0.5, 0];
/** Where the doors are hinged. They swing up, as they do on the real car. */
const HINGE: [number, number, number] = [0.8, 0.5, 0];

/** Takes a while to model, so it is built once and kept for later visits to a page with the car. */
let insideParts: ReturnType<typeof buildInside> | undefined;
const buildInside = () => ({ interior: buildInterior(), engine: buildEngine(), chassis: buildChassis() });

function createInside() {
  const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, ...p });
  const texture = screenTexture();
  const mats = {
    steel: std({ color: "#8fa3b8", metalness: 0.95, roughness: 0.32 }),
    cast: std({ color: "#3a4f68", metalness: 0.7, roughness: 0.45 }),
    accent: std({ color: "#3eb6e8", metalness: 0.3, roughness: 0.38 }),
    leather: std({ color: "#b9c2cb", roughness: 0.58 }),
    cabin: std({ color: "#1b2330", roughness: 0.72 }),
    black: std({ color: "#07090d", roughness: 0.5 }),
    chrome: std({ color: "#dbe3ea", metalness: 1, roughness: 0.14 }),
    screen: new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }),
  };
  const parts = (insideParts ??= buildInside());
  return {
    mats,
    ...parts,
    dispose() {
      [mats, ...Object.values(parts)].forEach((set) => Object.values(set).forEach((x) => x.dispose()));
      texture.dispose();
    },
  };
}

/** The Lamborghini. It is the one the scroll story takes apart. */
export const Car = memo(function Car({ state, paint }: { state: CarState; paint: string }) {
  const parts = useCarParts("lamborghini");
  const scan = useMemo(() => ({ value: 3 }), []);
  const [firstPaint] = useState(paint);
  const finishes = useMemo(() => createFinishes(firstPaint, scan), [firstPaint, scan]);
  const inside = useMemo(createInside, []);
  useEffect(() => () => finishes.dispose(), [finishes]);
  useEffect(() => () => inside.dispose(), [inside]);

  const shell = useRef<THREE.Group>(null);
  const engineCover = useRef<THREE.Group>(null);
  const bonnet = useRef<THREE.Group>(null);
  const doors = useRef<(THREE.Group | null)[]>([]);
  const running = useRef<THREE.Group>(null);
  const engine = useRef<THREE.Group>(null);
  const spread = useMemo(() => ({ value: 0 }), []);

  useFrame((_, dt) => {
    const { explode, xray, pitch = 0 } = state;
    finishes.repaint(paint, dt);
    finishes.setLamps(state.lamps);
    scan.value = THREE.MathUtils.lerp(2.75, -2.75, xray);
    spread.value = explode * 0.62;
    if (shell.current) {
      shell.current.position.y = explode * 0.5;
      shell.current.rotation.z = pitch;
    }
    if (engineCover.current) engineCover.current.position.y = explode * 0.34;
    if (bonnet.current) bonnet.current.position.set(explode * 0.12, explode * 0.26, 0);
    doors.current.forEach((door, i) => {
      if (!door) return;
      door.rotation.z = explode * -0.85;
      door.position.z = (i ? -1 : 1) * explode * 0.16;
    });
    // Nothing inside can be seen through the dark glass until the sweep starts.
    if (running.current) running.current.visible = xray > 0.02;
    if (engine.current) engine.current.position.y = ENGINE[1] + explode * 0.34;
  });

  return (
    <group>
      <FloorShadow blobs={SHADOW} spread={spread} />
      <group ref={shell}>
        <PartMeshes parts={parts.body} mats={finishes.shell} />
        <group ref={engineCover}><PartMeshes parts={parts.hood} mats={finishes.shell} /></group>
        <group ref={bonnet}><PartMeshes parts={parts.bonnet} mats={finishes.shell} /></group>
        {[parts.doorL, parts.doorR].map((door, i) => (
          <group key={i} ref={(el) => { doors.current[i] = el; }} position={HINGE}>
            <group position={[-HINGE[0], -HINGE[1], 0]}><PartMeshes parts={door} mats={finishes.shell} /></group>
          </group>
        ))}
      </group>
      <PartMeshes parts={parts.under} mats={finishes.shell} />
      <PartMeshes parts={parts.brake} mats={finishes.wheels} />
      <Wheels model="lamborghini" parts={parts} materials={finishes.wheels} state={state} />
      <group ref={running}>
        <PartMeshes parts={inside.interior} mats={inside.mats} />
        <mesh material={inside.mats.screen} position={[0.6, 0.79, 0]} rotation-y={-Math.PI / 2}><planeGeometry args={[0.3, 0.13]} /></mesh>
        <PartMeshes parts={inside.chassis} mats={inside.mats} />
        <group ref={engine} position={ENGINE}><PartMeshes parts={inside.engine} mats={inside.mats} /></group>
      </group>
    </group>
  );
});
