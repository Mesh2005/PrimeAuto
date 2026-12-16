"use client";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Environment, Lightformer, PerformanceMonitor, Preload } from "@react-three/drei";
import * as THREE from "three";
import { SettledCanvas } from "./SettledCanvas";

export const ease = (t: number) => t * t * (3 - 2 * t);
export const ramp = (v: number, a: number, b: number) => ease(Math.min(1, Math.max(0, (v - a) / (b - a))));

/**
 * Critically damped follow: eases in as well as out, so scroll steps never show as jerks.
 * `v` holds the current velocity between frames.
 */
export function follow(from: number, to: number, v: { current: number }, time: number, dt: number) {
  const w = 2 / time;
  const x = w * dt;
  const decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x ** 3);
  const gap = from - to;
  const step = (v.current + w * gap) * dt;
  v.current = (v.current - w * step) * decay;
  return to + (gap + step) * decay;
}

/** Sharpness steps, best first. Slower devices drop down until motion is fluid. */
const SHARPNESS = [1.5, 1.2, 1];

function FloorGlow() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
        fragmentShader:
          "varying vec2 vUv; void main(){ float d = length(vUv-.5)*2.; float a = pow(max(0.,1.-d),1.7); gl_FragColor = vec4(vec3(.10,.36,.66), a*.6); }",
      }),
    []
  );
  useEffect(() => () => material.dispose(), [material]);
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={-0.004} material={material}>
      <planeGeometry args={[15, 15]} />
    </mesh>
  );
}

/** The navy photo studio every vehicle scene shares: canvas, soft boxes, floor and shadow. */
export function Stage({ active, children }: { active: boolean; children: ReactNode }) {
  const [level, setLevel] = useState(0);
  return (
    <SettledCanvas
      dpr={[1, SHARPNESS[level]]}
      frameloop={active ? "always" : "never"}
      camera={{ fov: 30, near: 0.1, far: 60, position: [5, 1.5, 5] }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      aria-hidden
    >
      {active && level < SHARPNESS.length - 1 && (
        <PerformanceMonitor key={level} bounds={(hz) => [Math.min(54, hz * 0.9), 1000]} onDecline={() => setLevel((l) => Math.min(l + 1, SHARPNESS.length - 1))} />
      )}
      {children}
      <FloorGlow />
      <Environment resolution={512} frames={1}>
        <color attach="background" args={["#23588f"]} />
        <Lightformer form="rect" intensity={3.6} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[9, 1.3, 1]} />
        <Lightformer form="rect" intensity={1.35} position={[0, 5.2, 6]} rotation-x={Math.PI / 4 + Math.PI} scale={[26, 2.6, 1]} />
        <Lightformer form="rect" intensity={1.35} position={[0, 5.2, -6]} rotation-x={Math.PI / 4} scale={[26, 2.6, 1]} />
        <Lightformer form="rect" intensity={2.2} position={[9, 3, 0]} rotation-y={-Math.PI / 2} scale={[12, 2, 1]} />
        <Lightformer form="rect" intensity={2} color="#a5dcf7" position={[-9, 2.6, 0]} rotation-y={Math.PI / 2} scale={[12, 1.8, 1]} />
        <mesh position-y={-1.2} rotation-x={-Math.PI / 2}>
          <circleGeometry args={[14, 32]} />
          <meshBasicMaterial color="#0a2c57" />
        </mesh>
      </Environment>
      <Preload all />
    </SettledCanvas>
  );
}
