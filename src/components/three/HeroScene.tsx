"use client";
import { memo, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Car, type CarState } from "./Car";
import { ease, follow, ramp, Stage } from "./Stage";

export type HeroInput = {
  /** scroll position through the story, 0 to 3 (one unit per chapter) */
  chapter: number;
  /** extra rotation from dragging, in radians */
  yaw: number;
};

type Shot = { az: number; el: number; dist: number; y: number };
// Camera angle for each chapter. az 0 looks at the car's side, 90 at its nose.
const SHOTS: Shot[] = [
  { az: 48, el: 7, dist: 8, y: 0.62 },
  { az: 8, el: 5, dist: 9.4, y: 0.66 },
  { az: 34, el: 22, dist: 9.3, y: 0.82 },
  { az: -52, el: 9, dist: 8.6, y: 0.66 },
];

/** The entrance: headlights in the dark, a run from the far left, then the studio lights come up. */
const ARRIVE = 2.9;
const RUN_UP = 24;

/** Light thrown on the floor ahead of the car. */
function Beams({ strength }: { strength: { value: number } }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uStrength: strength },
        vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader: /* glsl */ `
          varying vec2 vUv; uniform float uStrength;
          float lamp(float z){ float w = 0.05 + vUv.x * 0.2; float d = (vUv.y - z) / w; return exp(-d * d); }
          void main(){
            float reach = smoothstep(0.0, 0.1, vUv.x) * pow(1.0 - vUv.x, 1.8);
            gl_FragColor = vec4(vec3(0.62, 0.86, 1.0), (lamp(0.35) + lamp(0.65)) * reach * uStrength);
          }`,
      }),
    [strength]
  );
  useEffect(() => () => material.dispose(), [material]);
  return (
    <mesh material={material} position={[5.2, 0.006, 0]} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[6.4, 4.2]} />
    </mesh>
  );
}

type RigProps = { input: React.RefObject<HeroInput>; paint: string; reduced: boolean };

function Rig({ input, paint, reduced }: RigProps) {
  const car = useRef<THREE.Group>(null);
  const state = useMemo<CarState>(() => ({ xray: 0, explode: 0, lamps: 0, wheelSpin: 0, pitch: 0 }), []);
  const smooth = useRef({ chapter: 0, yaw: 0, time: 0 });
  const beams = useMemo(() => ({ value: 0 }), []);
  const chapterSpeed = useRef(0);
  const yawSpeed = useRef(0);

  useFrame(({ camera, size, scene }, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const s = smooth.current;
    if (reduced) s.time = 10;
    else if (s.time === 10) s.time = 0; // animations were just switched on: play the entrance
    else s.time = Math.min(s.time + dt, 9);
    s.chapter = follow(s.chapter, input.current.chapter, chapterSpeed, 0.3, dt);
    s.yaw = follow(s.yaw, input.current.yaw, yawSpeed, 0.22, dt);
    const c = s.chapter;

    const left = Math.max(0, 1 - s.time / ARRIVE);
    const roll = RUN_UP * left ** 3;
    // The nose dips under braking, then settles.
    const since = s.time - ARRIVE;
    const settle = since > 0 ? Math.exp(-since * 4.5) * Math.cos(since * 9) : ramp(s.time, ARRIVE * 0.35, ARRIVE * 0.95);
    state.pitch = reduced ? 0 : -0.016 * settle;
    scene.environmentIntensity = 0.06 + ramp(s.time, ARRIVE * 0.45, ARRIVE + 0.5) * 0.94;
    state.lamps = ramp(s.time, 0, 0.15) * (1 - ramp(c, 0.9, 1.2)) + ramp(c, 2.5, 2.9);
    beams.value = (0.75 - ramp(s.time, ARRIVE * 0.6, ARRIVE + 0.6) * 0.6) * state.lamps;
    state.xray = ramp(c, 0.6, 1.4) * (1 - ramp(c, 2.3, 2.85));
    state.explode = ramp(c, 1.45, 2) * (1 - ramp(c, 2.1, 2.5));
    state.wheelSpin = (roll - ramp(c, 2.4, 3) * 0.5) / 0.35;

    if (car.current) {
      car.current.position.x = -roll;
      car.current.rotation.y = s.yaw;
    }

    const i = Math.min(SHOTS.length - 2, Math.floor(c));
    const t = ease(Math.min(1, Math.max(0, c - i)));
    const mix = (key: keyof Shot) => THREE.MathUtils.lerp(SHOTS[i][key], SHOTS[i + 1][key], t);
    const az = THREE.MathUtils.degToRad(mix("az"));
    const el = THREE.MathUtils.degToRad(mix("el"));
    const aspect = size.width / size.height;
    const wide = aspect > 1.05;
    const dist = mix("dist") * (wide ? Math.max(1, 1.62 / aspect) : Math.min(2.1, 1.12 / aspect));
    const y = mix("y");
    camera.position.set(Math.sin(az) * Math.cos(el) * dist, y + Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist);
    camera.lookAt(0, y, 0);
    // Keep the car clear of the copy: to the right on wide screens, up on tall ones.
    (camera as THREE.PerspectiveCamera).setViewOffset(
      size.width,
      size.height,
      wide ? -size.width * 0.195 : 0,
      wide ? -size.height * 0.02 : size.height * 0.2,
      size.width,
      size.height
    );
  });

  return (
    <group ref={car}>
      <Car state={state} paint={paint} />
      <Beams strength={beams} />
    </group>
  );
}

export default memo(function HeroScene({ active, ...rig }: RigProps & { active: boolean }) {
  return (
    <Stage active={active}>
      <Rig {...rig} />
    </Stage>
  );
});
