"use client";
import { memo, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { buildBody, latheZ, WHEELS } from "./carGeometry";
import { buildCaliper, buildChassis, buildDisc, buildEngine, buildInterior, buildTrim, buildWheel, type PartSet } from "./carParts";
import { clipAtScan, createBodyMaterial, createLiningMaterial } from "./bodyMaterial";
import { FloorShadow } from "./FloorShadow";
import { plateTexture, screenTexture, sidewallTexture } from "./carTextures";

export type CarState = {
  /** 0 = fully painted, 1 = fully a line drawing */
  xray: number;
  /** 0 = assembled, 1 = parts pulled apart */
  explode: number;
  /** 0 = lamps off, 1 = on */
  lamps: number;
  wheelSpin: number;
  /** body lean over the wheels in radians, nose down below 0 */
  pitch?: number;
};

const CORNERS = [
  [WHEELS.front, 1],
  [WHEELS.front, -1],
  [WHEELS.rear, 1],
  [WHEELS.rear, -1],
] as const;

const SHADOW = [
  { x: 0, z: 0, w: 4.1, d: 1.5 },
  ...CORNERS.map(([x, s]) => ({ x, z: -s * WHEELS.z, w: 0.36, d: 0.22 })),
];

function createGeometry() {
  return {
    body: buildBody(),
    lining: buildBody(120, 48), // seen only through glass, so it can be coarser
    liner: latheZ([[0.001, -0.17], [0.415, -0.17], [0.415, 0.19]], 40),
    trim: buildTrim(),
    interior: buildInterior(),
    engine: buildEngine(),
    chassis: buildChassis(),
    wheel: buildWheel(),
    disc: buildDisc(),
    caliper: buildCaliper(),
  };
}

function disposeGeometry(geo: ReturnType<typeof createGeometry>) {
  for (const g of Object.values(geo)) {
    if (g instanceof THREE.BufferGeometry) g.dispose();
    else Object.values(g).forEach((part) => part.dispose());
  }
}

function createMaterials() {
  const { material: body, uniforms } = createBodyMaterial();
  const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(p);
  const side = THREE.DoubleSide;
  const scan = uniforms.uScan;
  const textures = { plate: plateTexture(), screen: screenTexture(), sidewall: sidewallTexture() };
  const black = { color: "#07090d", roughness: 0.5, side };
  const chrome = { color: "#dbe3ea", metalness: 1, roughness: 0.14, side };
  const badge = { color: "#0b4f9c", metalness: 0.4, roughness: 0.25 };
  const parts = {
    rubber: std({ color: "#0b0d11", roughness: 0.86, side }),
    alloy: std({ color: "#cfd7df", metalness: 1, roughness: 0.2, side }),
    barrel: std({ color: "#171c24", metalness: 0.8, roughness: 0.38, side }),
    steel: std({ color: "#8fa3b8", metalness: 0.95, roughness: 0.32, side }),
    cast: std({ color: "#3a4f68", metalness: 0.7, roughness: 0.45, side }),
    accent: std({ color: "#3eb6e8", metalness: 0.3, roughness: 0.38 }),
    leather: std({ color: "#b9c2cb", roughness: 0.58 }),
    cabin: std({ color: "#1b2330", roughness: 0.72 }),
    badge: std(badge),
    black: std(black),
    chrome: std(chrome),
  };
  // Trim is fixed to the shell, so it disappears with it when the sweep passes.
  const trim = {
    paint: clipAtScan(new THREE.MeshPhysicalMaterial({ metalness: 0.35, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.04, side }), scan),
    black: clipAtScan(std(black), scan),
    chrome: clipAtScan(std(chrome), scan),
    amber: clipAtScan(std({ color: "#f6a21a", roughness: 0.3 }), scan),
    badge: clipAtScan(std(badge), scan),
  };
  const other = {
    body,
    lining: createLiningMaterial(scan),
    dark: std({ color: "#04060a", roughness: 1, side }),
    plate: std({ map: textures.plate, roughness: 0.45 }),
    screen: new THREE.MeshBasicMaterial({ map: textures.screen, toneMapped: false }),
    sidewall: std({ map: textures.sidewall, transparent: true, roughness: 0.8, depthWrite: false }),
  };
  const dispose = () => [parts, trim, other, textures].forEach((set) => Object.values(set).forEach((x) => x.dispose()));
  return { parts, trim, uniforms, dispose, ...other };
}

/** One mesh per material. */
function PartMeshes({ parts, mats }: { parts: PartSet; mats: Record<string, THREE.Material> }) {
  return Object.entries(parts).map(([name, g]) => <mesh key={name} geometry={g} material={mats[name]} />);
}

export const Car = memo(function Car({ state, paint }: { state: CarState; paint: string }) {
  const geo = useMemo(createGeometry, []);
  const mat = useMemo(createMaterials, []);
  useEffect(() => () => disposeGeometry(geo), [geo]);
  useEffect(() => () => mat.dispose(), [mat]);

  const shell = useRef<THREE.Group>(null);
  const cabin = useRef<THREE.Group>(null);
  const engine = useRef<THREE.Group>(null);
  const running = useRef<THREE.Group>(null);
  const frontPlate = useRef<THREE.Mesh>(null);
  const rearPlate = useRef<THREE.Mesh>(null);
  const liners = useRef<(THREE.Mesh | null)[]>([]);
  const corners = useRef<(THREE.Group | null)[]>([]);
  const spinners = useRef<(THREE.Group | null)[]>([]);
  const discs = useRef<(THREE.Group | null)[]>([]);
  const spread = useMemo(() => ({ value: 0 }), []);
  const target = useMemo(() => new THREE.Color(), []);

  useFrame((_, dt) => {
    const u = mat.uniforms;
    u.uPaint.value.lerp(target.set(paint), 1 - Math.exp(-Math.min(dt, 0.05) * 5));
    mat.trim.paint.color.copy(u.uPaint.value);
    const scan = (u.uScan.value = THREE.MathUtils.lerp(2.6, -2.6, state.xray));
    u.uLamps.value = state.lamps;
    spread.value = state.explode * 0.62;
    if (shell.current) {
      shell.current.position.y = state.explode * 0.5;
      shell.current.rotation.z = state.pitch ?? 0;
    }
    if (cabin.current) cabin.current.rotation.z = state.pitch ?? 0;
    if (running.current) running.current.visible = state.xray > 0.02;
    if (engine.current) engine.current.position.y = 0.52 + state.explode * 0.3;
    if (frontPlate.current) frontPlate.current.visible = scan > 2.3;
    if (rearPlate.current) rearPlate.current.visible = scan > -2.25;
    CORNERS.forEach(([x, side], i) => {
      const liner = liners.current[i];
      const corner = corners.current[i];
      const spinner = spinners.current[i];
      const disc = discs.current[i];
      if (liner) liner.visible = scan > x; // gone once the sweep passes this wheel
      if (corner) corner.position.z = side * (WHEELS.z + state.explode * 0.62);
      if (spinner) spinner.rotation.z = state.wheelSpin * side;
      if (disc) disc.rotation.z = state.wheelSpin * side;
    });
  });

  return (
    <group>
      <FloorShadow blobs={SHADOW} spread={spread} />
      <group ref={shell}>
        <mesh geometry={geo.lining} material={mat.lining} />
        <mesh geometry={geo.body} material={mat.body} renderOrder={2} />
        <PartMeshes parts={geo.trim} mats={mat.trim} />
        <mesh ref={frontPlate} material={mat.plate} position={[2.309, 0.5, 0]} rotation-y={Math.PI / 2}><planeGeometry args={[0.5, 0.11]} /></mesh>
        <mesh ref={rearPlate} material={mat.plate} position={[-2.262, 0.57, 0]} rotation={[0, -Math.PI / 2, 0.4, "ZYX"]}><planeGeometry args={[0.5, 0.11]} /></mesh>
        {CORNERS.map(([x, s], i) => (
          <mesh key={`${x}${s}`} ref={(el) => { liners.current[i] = el; }} geometry={geo.liner} material={mat.dark} position={[x, WHEELS.y, s * 0.7]} rotation-y={s > 0 ? 0 : Math.PI} />
        ))}
      </group>

      <group ref={cabin}>
      <PartMeshes parts={geo.interior} mats={mat.parts} />
      <mesh material={mat.dark} position={[0.622, 0.95, 0]}><boxGeometry args={[0.016, 0.175, 0.335]} /></mesh>
      <mesh material={mat.screen} position={[0.612, 0.95, 0]} rotation-y={-Math.PI / 2}><planeGeometry args={[0.32, 0.16]} /></mesh>
      <mesh material={mat.screen} position={[0.597, 0.95, 0.36]} rotation-y={-Math.PI / 2}><planeGeometry args={[0.27, 0.05]} /></mesh>
      </group>

      <group ref={running}>
        <PartMeshes parts={geo.chassis} mats={mat.parts} />
        <group ref={engine} position={[1.36, 0.52, 0]}><PartMeshes parts={geo.engine} mats={mat.parts} /></group>
      </group>

      {CORNERS.map(([x, s], i) => (
        <group key={`${x}${s}`}>
          <group position={[x, WHEELS.y, s * 0.775]} rotation-y={s > 0 ? 0 : Math.PI}>
            <group ref={(el) => { discs.current[i] = el; }}><PartMeshes parts={geo.disc} mats={mat.parts} /></group>
            {/* behind the axle on the front wheels, ahead of it on the rear */}
            <group rotation-z={x > 0 === s > 0 ? Math.PI - 0.35 : 0.35}><PartMeshes parts={geo.caliper} mats={mat.parts} /></group>
          </group>
          <group ref={(el) => { corners.current[i] = el; }} position={[x, WHEELS.y, s * WHEELS.z]} rotation-y={s > 0 ? 0 : Math.PI}>
            <group ref={(el) => { spinners.current[i] = el; }}>
              <PartMeshes parts={geo.wheel} mats={mat.parts} />
              <mesh material={mat.sidewall} position-z={0.1235}><ringGeometry args={[0.278, 0.327, 96]} /></mesh>
            </group>
          </group>
        </group>
      ))}
    </group>
  );
});
