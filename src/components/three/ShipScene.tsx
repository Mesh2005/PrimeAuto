"use client";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { PerformanceMonitor, useGLTF, useTexture } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { compileGently, nextFrame } from "./prepare";
import { createSea, createSky, SUN } from "./sea";
import { SettledCanvas } from "./SettledCanvas";
import { Surroundings } from "./Surroundings";

const SHIP = "/models/container-ship.glb";
const WAVES = "/models/waves.webp";
/** How deep the laden hull sits. */
const DRAFT = 3.2;
/** Shape of the picture the view is composed for. */
const ASPECT = 720 / 520;
const SHARPNESS = [1.5, 1.2, 1];

function Voyage({ onReady }: { onReady: () => void }) {
  const { scene: ship } = useGLTF(SHIP, false, true);
  const waves = useTexture(WAVES);
  const hull = useRef<THREE.Group>(null);
  const afloat = useRef<THREE.Group>(null);
  const time = useRef(0);
  const { gl, scene, camera } = useThree();

  const sea = useMemo(() => {
    waves.wrapS = waves.wrapT = THREE.RepeatWrapping;
    waves.anisotropy = 8;
    waves.needsUpdate = true;
    return createSea(waves);
  }, [waves]);

  // Everything is made ready a little at a time, so the page never freezes. The still picture stays up meanwhile.
  useEffect(() => {
    let cancelled = false;
    const prepare = async () => {
      gl.shadowMap.autoUpdate = false;
      const textures = new Set<THREE.Texture>([waves]);
      ship.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.castShadow = o.receiveShadow = true;
        const { map, normalMap, roughnessMap } = o.material as THREE.MeshStandardMaterial;
        if (map) map.anisotropy = 8;
        for (const t of [map, normalMap, roughnessMap]) if (t) textures.add(t);
      });
      while (!scene.environment) {
        await nextFrame();
        if (cancelled) return;
      }
      for (const t of textures) {
        await nextFrame();
        if (cancelled) return;
        gl.initTexture(t);
      }
      await compileGently(gl, scene, camera, () => cancelled, [new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType }), null]);
      if (cancelled || !afloat.current) return;
      afloat.current.visible = true;
      gl.shadowMap.needsUpdate = true; // once: the ship barely moves against the light
      await nextFrame();
      await nextFrame();
      if (!cancelled) onReady();
    };
    prepare();
    return () => {
      cancelled = true;
    };
  }, [ship, waves, gl, scene, camera, onReady]);

  useFrame(({ size }, dt) => {
    const t = (time.current += Math.min(dt, 0.05));
    (sea.material as THREE.ShaderMaterial).uniforms.uTime.value = t;
    if (hull.current) {
      hull.current.position.y = -DRAFT + Math.sin(t * 0.55) * 0.1;
      hull.current.rotation.set(Math.sin(t * 0.42) * 0.009, 0, Math.sin(t * 0.5 + 1) * 0.0045);
    }
    const az = THREE.MathUtils.degToRad(37 + Math.sin(t * 0.09) * 5);
    const dist = 119 * Math.max(1, ASPECT / (size.width / size.height));
    camera.position.set(Math.sin(az) * dist + 4, 17.5, Math.cos(az) * dist);
    camera.lookAt(7, 7, 0);
  });

  return (
    <>
      <directionalLight
        position={SUN.clone().multiplyScalar(120)}
        intensity={3.4}
        color="#fff3e0"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0006}
        shadow-normalBias={0.06}
      >
        <orthographicCamera attach="shadow-camera" args={[-52, 52, 30, -30, 10, 230]} />
      </directionalLight>
      <group ref={afloat} visible={false}>
        <group ref={hull}>
          <primitive object={ship} />
        </group>
        <primitive object={sea} />
      </group>
    </>
  );
}

function Sky() {
  const material = useMemo(createSky, []);
  return (
    <Surroundings size={1024} background>
      <mesh scale={100} material={material}>
        <sphereGeometry args={[1, 48, 32]} />
      </mesh>
    </Surroundings>
  );
}

/** A container ship under way. Decorative: the page shows a still of it until this is ready. */
export default function ShipScene({ active, onReady }: { active: boolean; onReady: () => void }) {
  const [level, setLevel] = useState(() => (window.innerWidth >= 1024 ? 0 : 1));
  return (
    <SettledCanvas
      shadows="percentage"
      dpr={[1, SHARPNESS[level]]}
      frameloop={active ? "always" : "never"}
      camera={{ fov: 28, near: 1, far: 9000, position: [73, 17.5, 91] }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      aria-hidden
    >
      {active && level < SHARPNESS.length - 1 && (
        <PerformanceMonitor key={level} threshold={0.5} bounds={(hz) => [Math.min(57, hz * 0.95), 1000]} onDecline={() => setLevel((l) => Math.min(l + 1, SHARPNESS.length - 1))} />
      )}
      <Sky />
      <Suspense fallback={null}>
        <Voyage onReady={onReady} />
      </Suspense>
    </SettledCanvas>
  );
}
