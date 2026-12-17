"use client";
import { useEffect, useMemo } from "react";
import * as THREE from "three";

type Blob = { x: number; z: number; w: number; d: number };

/**
 * Soft shadow painted from a few rounded boxes. A rendered shadow would mean drawing the
 * whole vehicle a second time every frame. `spread` moves the blobs out with the wheels.
 */
export function FloorShadow({ blobs, spread, size = [9, 6] }: { blobs: Blob[]; spread?: { value: number }; size?: [number, number] }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uBlobs: { value: blobs.map((b) => new THREE.Vector4(b.x, b.z, b.w / 2, b.d / 2)) },
          uSpread: spread ?? { value: 0 },
        },
        vertexShader: "varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader: /* glsl */ `
          varying vec2 vP; uniform vec4 uBlobs[${blobs.length}]; uniform float uSpread;
          void main(){
            float light = 1.0;
            for (int i = 0; i < ${blobs.length}; i++) {
              vec4 b = uBlobs[i];
              float small = step(b.w, 0.3);
              vec2 q = abs(vP - vec2(b.x, b.y + sign(b.y) * uSpread * small)) - b.zw;
              float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
              float soft = mix(0.3, 0.11, small);
              light *= 1.0 - (1.0 - smoothstep(-soft, soft, d)) * mix(0.93 - uSpread * 0.5, 0.85, small);
            }
            gl_FragColor = vec4(0.003, 0.02, 0.06, 1.0 - light);
          }`,
      }),
    [blobs, spread]
  );
  useEffect(() => () => material.dispose(), [material]);
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={0.002} material={material} renderOrder={-1}>
      <planeGeometry args={size} />
    </mesh>
  );
}
