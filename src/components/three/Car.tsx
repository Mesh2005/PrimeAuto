"use client";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { clipAtScan, createFinishes } from "./carMaterials";
import { MODELS, preloadCars, shadowOf, useCarParts } from "./carModels";
import { buildChassis, buildEngine } from "./carParts";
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

preloadCars("bmw");
const SHADOW = shadowOf(MODELS.bmw);
/** Where the engine sits under the bonnet. */
export const ENGINE: [number, number, number] = [1.48, 0.52, 0];
/** Each door swings out around its front edge. `side` is 1 on the right, -1 on the left. */
const DOORS = [
  { part: "doorFL", x: 1.02, side: 1, open: 0.95 },
  { part: "doorRL", x: -0.12, side: 1, open: 0.8 },
  { part: "doorFR", x: 1.02, side: -1, open: 0.95 },
  { part: "doorRR", x: -0.12, side: -1, open: 0.8 },
];
const HINGE_Z = 0.9;

/**
 * The roundels on the nose and the boot lid. The downloaded model lost the badges' picture when it was
 * simplified, leaving only blurred rings, so the real logo is laid over them: centre and facing measured from the file.
 * `right` is the logo's right-hand side as you look at it.
 */
const LOGO = "/brands/bmw.webp";
const BADGES = [
  { centre: [2.596, 0.832, 0], facing: [0.544, 0.839, 0], right: [0, 0, -1], radius: 0.064 },
  { centre: [-2.595, 1.006, 0], facing: [-1, 0.03, 0], right: [0, 0, 1], radius: 0.05 },
] as const;
useTexture.preload(LOGO);

function badgeGeometry() {
  return mergeGeometries(
    BADGES.map(({ centre, facing, right, radius }) => {
      const normal = new THREE.Vector3(...facing).normalize();
      const side = new THREE.Vector3(...right);
      const up = new THREE.Vector3().crossVectors(normal, side);
      const place = new THREE.Matrix4().makeBasis(side, up, normal).setPosition(new THREE.Vector3(...centre).addScaledVector(normal, 0.007));
      return new THREE.CircleGeometry(radius, 48).applyMatrix4(place);
    })
  );
}

function Badge({ scan }: { scan: { value: number } }) {
  const logo = useTexture(LOGO);
  const geometry = useMemo(badgeGeometry, []);
  const material = useMemo(() => {
    logo.colorSpace = THREE.SRGBColorSpace;
    logo.anisotropy = 16;
    // A little glow of its own keeps the colours clear in the dark studio.
    const mat = new THREE.MeshStandardMaterial({ map: logo, emissiveMap: logo, emissive: "#ffffff", emissiveIntensity: 0.35, alphaTest: 0.5, metalness: 0.1, roughness: 0.25, polygonOffset: true, polygonOffsetFactor: -4 });
    return clipAtScan(mat, scan);
  }, [logo, scan]);
  useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);
  return <mesh geometry={geometry} material={material} />;
}

/** Takes a while to model, so it is built once and kept for later visits to a page with the car. */
let insideParts: ReturnType<typeof buildInside> | undefined;
const buildInside = () => ({ engine: buildEngine(), chassis: buildChassis() });

function createInside() {
  const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, ...p });
  const mats = {
    steel: std({ color: "#8fa3b8", metalness: 0.95, roughness: 0.32 }),
    cast: std({ color: "#3a4f68", metalness: 0.7, roughness: 0.45 }),
    accent: std({ color: "#3eb6e8", metalness: 0.3, roughness: 0.38 }),
    black: std({ color: "#07090d", roughness: 0.5 }),
    chrome: std({ color: "#dbe3ea", metalness: 1, roughness: 0.14 }),
  };
  const parts = (insideParts ??= buildInside());
  return {
    mats,
    ...parts,
    dispose() {
      [mats, ...Object.values(parts)].forEach((set) => Object.values(set).forEach((x) => x.dispose()));
    },
  };
}

/** The BMW. It is the one the scroll story takes apart. */
export const Car = memo(function Car({ state, paint }: { state: CarState; paint: string }) {
  const parts = useCarParts("bmw");
  const scan = useMemo(() => ({ value: 3 }), []);
  const [firstPaint] = useState(paint);
  const finishes = useMemo(() => createFinishes(firstPaint, scan), [firstPaint, scan]);
  const inside = useMemo(createInside, []);
  useEffect(() => () => finishes.dispose(), [finishes]);
  useEffect(() => () => inside.dispose(), [inside]);

  const shell = useRef<THREE.Group>(null);
  const bonnet = useRef<THREE.Group>(null);
  const doors = useRef<(THREE.Group | null)[]>([]);
  const running = useRef<THREE.Group>(null);
  const engine = useRef<THREE.Group>(null);
  const spread = useMemo(() => ({ value: 0 }), []);

  useFrame((_, dt) => {
    const { explode, xray, pitch = 0 } = state;
    finishes.repaint(paint, dt);
    finishes.setLamps(state.lamps);
    scan.value = THREE.MathUtils.lerp(2.95, -2.95, xray);
    spread.value = explode * 0.62;
    if (shell.current) {
      shell.current.position.y = explode * 0.5;
      shell.current.rotation.z = pitch;
    }
    if (bonnet.current) bonnet.current.position.set(explode * 0.1, explode * 0.42, 0);
    doors.current.forEach((door, i) => {
      if (!door) return;
      const { side, open } = DOORS[i];
      door.rotation.y = explode * open * side;
      door.position.z = side * (HINGE_Z + explode * 0.2);
    });
    // Hidden under the paint until the sweep starts.
    if (running.current) running.current.visible = xray > 0.02;
    if (engine.current) engine.current.position.y = ENGINE[1] + explode * 0.34;
  });

  return (
    <group>
      <FloorShadow blobs={SHADOW} spread={spread} />
      <group ref={shell}>
        <PartMeshes parts={parts.body} mats={finishes.shell} />
        <Badge scan={scan} />
        <group ref={bonnet}><PartMeshes parts={parts.bonnet} mats={finishes.shell} /></group>
        {DOORS.map(({ part, x, side }, i) => (
          <group key={part} ref={(el) => { doors.current[i] = el; }} position={[x, 0, side * HINGE_Z]}>
            <group position={[-x, 0, -side * HINGE_Z]}><PartMeshes parts={parts[part]} mats={finishes.shell} /></group>
          </group>
        ))}
      </group>
      <PartMeshes parts={parts.cabin} mats={finishes.wheels} />
      <Wheels model="bmw" parts={parts} materials={finishes.wheels} state={state} />
      <group ref={running}>
        <PartMeshes parts={inside.chassis} mats={inside.mats} />
        <group ref={engine} position={ENGINE}><PartMeshes parts={inside.engine} mats={inside.mats} /></group>
      </group>
    </group>
  );
});
