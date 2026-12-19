"use client";
import { startTransition, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Lightformer, PerformanceMonitor } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { compileGently, nextFrame } from "./prepare";
import { SettledCanvas } from "./SettledCanvas";
import { Surroundings } from "./Surroundings";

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

/**
 * Keeps the vehicles hidden until the graphics card has their shaders ready. Compiling happens in
 * the background, so the page never freezes, and scenes wait for `isReady` before they start moving.
 */
function Prepared({ children }: { children: ReactNode }) {
  const group = useRef<THREE.Group>(null);
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    let cancelled = false;
    const prepare = async () => {
      while (!scene.environment && !cancelled) await nextFrame(); // the shaders depend on the lighting
      if (!cancelled) await compileGently(gl, scene, camera, () => cancelled);
      if (cancelled || !group.current) return;
      group.current.visible = true;
      scene.userData.ready = true;
    };
    prepare();
    return () => {
      cancelled = true;
      scene.userData.ready = false;
    };
  }, [gl, scene, camera]);
  return <group ref={group} visible={false}>{children}</group>;
}

/** Mounts its children a moment after the rest, so building them does not share a frame with the lighting. */
function Next({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    let cancelled = false;
    nextFrame().then(nextFrame).then(() => !cancelled && startTransition(() => setMounted(true))); // a transition: React builds them in small steps
    return () => {
      cancelled = true;
    };
  }, []);
  return mounted && children;
}
export const isReady = (scene: THREE.Scene) => scene.userData.ready === true;

/**
 * Draws the scene each frame unless the scene has marked itself `still` (nothing moved since the
 * frame already on screen). The canvas keeps showing that frame, so a resting scene costs almost nothing.
 */
function DrawWhenMoving() {
  useFrame(({ gl, scene, camera }) => {
    if (scene.userData.still !== true) gl.render(scene, camera);
  }, 1);
  return null;
}

/**
 * Tells DrawWhenMoving when a scene has come to rest: call it at the end of each frame with every
 * number that decides what is on screen. Three unchanged frames in a row count as still.
 */
export function useStillness() {
  const last = useRef<number[]>([]);
  const calm = useRef(0);
  return (scene: THREE.Scene, values: number[]) => {
    const before = last.current;
    const same = before.length === values.length && values.every((v, i) => Math.abs(v - before[i]) < 1e-5);
    last.current = values;
    calm.current = same ? calm.current + 1 : 0;
    scene.userData.still = calm.current > 2;
  };
}

/** The navy photo studio every vehicle scene shares: canvas, soft boxes, floor and shadow. */
export function Stage({ active, children }: { active: boolean; children: ReactNode }) {
  const [level, setLevel] = useState(() => (window.innerWidth >= 1024 ? 1 : 0)); // large canvases start a step lower
  return (
    <SettledCanvas
      dpr={[1, SHARPNESS[level]]}
      frameloop={active ? "always" : "never"}
      camera={{ fov: 30, near: 0.1, far: 60, position: [5, 1.5, 5] }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      aria-hidden
    >
      {active && level < SHARPNESS.length - 1 && (
        <PerformanceMonitor key={level} threshold={0.5} bounds={(hz) => [Math.min(57, hz * 0.95), 1000]} onDecline={() => setLevel((l) => Math.min(l + 1, SHARPNESS.length - 1))} />
      )}
      <DrawWhenMoving />
      <Suspense fallback={null}>
        <Next>
          <Prepared>{children}</Prepared>
        </Next>
      </Suspense>
      <FloorGlow />
      <Surroundings size={512}>
        <color attach="background" args={["#3f4d5e"]} />
        <Lightformer form="rect" intensity={3.6} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[9, 1.3, 1]} />
        <Lightformer form="rect" intensity={1.35} position={[0, 5.2, 6]} rotation-x={Math.PI / 4 + Math.PI} scale={[26, 2.6, 1]} />
        <Lightformer form="rect" intensity={1.35} position={[0, 5.2, -6]} rotation-x={Math.PI / 4} scale={[26, 2.6, 1]} />
        <Lightformer form="rect" intensity={2.2} position={[9, 3, 0]} rotation-y={-Math.PI / 2} scale={[12, 2, 1]} />
        <Lightformer form="rect" intensity={2} color="#e3eef6" position={[-9, 2.6, 0]} rotation-y={Math.PI / 2} scale={[12, 1.8, 1]} />
        <mesh position-y={-1.2} rotation-x={-Math.PI / 2}>
          <circleGeometry args={[14, 32]} />
          <meshBasicMaterial color="#16263a" />
        </mesh>
      </Surroundings>
    </SettledCanvas>
  );
}
