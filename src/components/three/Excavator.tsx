"use client";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { FloorShadow } from "./FloorShadow";

type P = [number, number];

/** A flat side profile given thickness across z, centred, with softened edges. */
function plate(points: P[], depth: number, bevel = 0.02) {
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3 });
  g.translate(0, 0, -(depth - bevel * 2) / 2);
  return g;
}

/** Crawler track outline: a long loop with round ends. */
function trackLoop(half: number, r: number): P[] {
  const arc = (cx: number, from: number): P[] =>
    Array.from({ length: 17 }, (_, i) => {
      const a = from + (i / 16) * Math.PI;
      return [cx + Math.cos(a) * r, r + Math.sin(a) * r];
    });
  return [...arc(half, -Math.PI / 2), ...arc(-half, Math.PI / 2)];
}

function Rod({ from, to, r, material }: { from: P; to: P; r: number; material: THREE.Material }) {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  return (
    <mesh position={[(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, 0]} rotation-z={Math.atan2(dy, dx) - Math.PI / 2} material={material}>
      <cylinderGeometry args={[r, r, Math.hypot(dx, dy), 18]} />
    </mesh>
  );
}

const mid = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** Hydraulic ram: a thick sleeve with a polished rod sliding out of it. */
function Ram({ from, to, z, sleeve, rod }: { from: P; to: P; z: number; sleeve: THREE.Material; rod: THREE.Material }) {
  return (
    <group position-z={z}>
      <Rod from={from} to={mid(from, to, 0.58)} r={0.052} material={sleeve} />
      <Rod from={mid(from, to, 0.5)} to={to} r={0.028} material={rod} />
    </group>
  );
}

const SHADOW = [
  { x: 0, z: 0, w: 2.3, d: 1.3 },
  { x: 0, z: 0.66, w: 2.4, d: 0.36 },
  { x: 0, z: -0.66, w: 2.4, d: 0.36 },
  { x: 2.45, z: 0.1, w: 0.5, d: 0.4 },
];

export function Excavator() {
  const g = useMemo(
    () => ({
      track: plate(trackLoop(0.95, 0.3), 0.36, 0.03),
      frame: plate(trackLoop(0.93, 0.19), 0.4, 0.02),
      house: plate([[-1.28, 0], [0.62, 0], [0.68, 0.12], [0.66, 0.34], [-0.1, 0.4], [-0.2, 0.62], [-1.1, 0.62], [-1.3, 0.46]], 1.36, 0.05),
      weight: plate([[-1.46, 0.02], [-1.0, 0.02], [-1.0, 0.56], [-1.3, 0.56], [-1.46, 0.4]], 1.4, 0.06),
      cab: plate([[-0.32, 0], [0.62, 0], [0.7, 0.4], [0.46, 1.02], [-0.3, 1.02]], 0.6, 0.04),
      glass: plate([[-0.22, 0.34], [0.58, 0.34], [0.61, 0.42], [0.41, 0.92], [-0.22, 0.92]], 0.625, 0.01),
      windscreen: plate([[0.655, 0.3], [0.735, 0.4], [0.5, 0.98], [0.44, 0.98]], 0.48, 0.005),
      boom: plate([[-0.1, -0.1], [0.12, -0.12], [1.12, 0.66], [2.36, 0.62], [2.4, 0.78], [1.15, 1.06], [0.86, 1.0], [-0.12, 0.12]], 0.26, 0.025),
      stick: plate([[-0.12, 0.42], [0.06, 0.4], [0.15, 0], [0.09, -1.3], [-0.07, -1.3], [-0.16, 0]], 0.2, 0.02),
      bucket: plate([[-0.1, 0.08], [0.1, 0.06], [0.16, -0.1], [0.1, -0.42], [-0.12, -0.6], [-0.42, -0.62], [-0.68, -0.44], [-0.6, -0.4], [-0.36, -0.44], [-0.14, -0.34], [-0.06, -0.14]], 0.62, 0.015),
    }),
    []
  );
  const m = useMemo(
    () => ({
      paint: new THREE.MeshPhysicalMaterial({ color: "#ffb52b", roughness: 0.42, metalness: 0.05, clearcoat: 0.7, clearcoatRoughness: 0.15 }),
      dark: new THREE.MeshStandardMaterial({ color: "#12161d", roughness: 0.72, metalness: 0.2 }),
      rubber: new THREE.MeshStandardMaterial({ color: "#0c0f14", roughness: 0.9 }),
      steel: new THREE.MeshStandardMaterial({ color: "#c4ced9", roughness: 0.2, metalness: 0.95 }),
      glass: new THREE.MeshPhysicalMaterial({ color: "#071422", roughness: 0.05, clearcoat: 1 }),
    }),
    []
  );
  useEffect(
    () => () => [...Object.values(g), ...Object.values(m)].forEach((x) => x.dispose()),
    [g, m]
  );

  return (
    <group position-x={-0.45}>
      <FloorShadow blobs={SHADOW} />
      {[0.66, -0.66].map((z) => (
        <group key={z} position-z={z}>
          <mesh geometry={g.track} material={m.rubber} />
          <mesh geometry={g.frame} material={m.dark} position-y={0.11} />
          {Array.from({ length: 26 }, (_, i) => (
            <group key={i} position-x={-0.94 + i * 0.075}>
              <mesh material={m.dark} position-y={0.612}><boxGeometry args={[0.05, 0.03, 0.4]} /></mesh>
              <mesh material={m.dark} position-y={-0.008}><boxGeometry args={[0.05, 0.03, 0.4]} /></mesh>
            </group>
          ))}
          {[-0.95, 0.95].map((x) => (
            <mesh key={x} material={m.steel} position={[x, 0.3, 0]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.15, 0.15, 0.43, 28]} /></mesh>
          ))}
          {[-0.5, -0.17, 0.17, 0.5].map((x) => (
            <mesh key={x} material={m.steel} position={[x, 0.19, 0]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.07, 0.07, 0.43, 20]} /></mesh>
          ))}
        </group>
      ))}
      <mesh material={m.dark} position-y={0.36}><boxGeometry args={[0.9, 0.26, 1.0]} /></mesh>
      <mesh material={m.dark} position-y={0.62}><cylinderGeometry args={[0.46, 0.46, 0.16, 40]} /></mesh>

      <group position-y={0.72} rotation-y={0.14}>
        <mesh geometry={g.house} material={m.paint} />
        <mesh geometry={g.weight} material={m.dark} />
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} material={m.dark} position={[-0.62, 0.22 + i * 0.075, 0]}><boxGeometry args={[0.46, 0.028, 1.4]} /></mesh>
        ))}
        <mesh material={m.dark} position={[-0.85, 0.74, -0.32]}><cylinderGeometry args={[0.045, 0.045, 0.3, 16]} /></mesh>
        <group position={[0, 0.34, 0.38]}>
          <mesh geometry={g.cab} material={m.paint} />
          <mesh geometry={g.glass} material={m.glass} />
          <mesh geometry={g.windscreen} material={m.glass} />
          <mesh material={m.dark} position={[0.06, 0.62, 0]}><boxGeometry args={[0.035, 0.64, 0.632]} /></mesh>
        </group>
        <group position={[0.42, 0.42, -0.14]}>
          <mesh geometry={g.boom} material={m.paint} />
          <Ram from={[0.3, -0.3]} to={[1.02, 0.78]} z={0.19} sleeve={m.dark} rod={m.steel} />
          <Ram from={[0.3, -0.3]} to={[1.02, 0.78]} z={-0.19} sleeve={m.dark} rod={m.steel} />
          <Ram from={[1.15, 1.12]} to={[2.24, 1.07]} z={0} sleeve={m.dark} rod={m.steel} />
          <group position={[2.3, 0.7, 0]} rotation-z={-0.3}>
            <mesh geometry={g.stick} material={m.paint} />
            <mesh material={m.steel} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.055, 0.055, 0.34, 20]} /></mesh>
            <Ram from={[0.2, 0.1]} to={[0.2, -1.06]} z={0} sleeve={m.dark} rod={m.steel} />
            <group position={[0.01, -1.26, 0]} rotation-z={0.35}>
              <mesh geometry={g.bucket} material={m.dark} />
              {[-0.24, -0.08, 0.08, 0.24].map((z) => (
                <mesh key={z} material={m.steel} position={[-0.7, -0.38, z]} rotation-z={0.9}><coneGeometry args={[0.035, 0.17, 4]} /></mesh>
              ))}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
