"use client";
import { memo, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Car, type CarState } from "./Car";
import { Companion, type CompanionState } from "./Companion";
import { MODELS, preloadCars, type ModelName } from "./carModels";
import { flareTexture } from "./carTextures";
import { ease, follow, isReady, ramp, Stage } from "./Stage";

export type HeroInput = {
  /** scroll position through the story, 0 to 3 (one unit per chapter) */
  chapter: number;
  /** extra rotation from dragging, in radians */
  yaw: number;
};

type Shot = { az: number; el: number; dist: number; y: number; x: number; z: number };
// Camera angle for each chapter. az 0 looks at the car's side, 90 at its nose; x and z are the spot it looks at.
const LINE_UP: Shot = { az: 73, el: 8, dist: 11.8, y: 0.78, x: -1, z: 0 };
const LINE_UP_TALL: Shot = { az: 73, el: 9, dist: 14.6, y: 0.78, x: -1, z: 0 };
const SHOTS: Shot[] = [
  LINE_UP,
  { az: 8, el: 5, dist: 9.4, y: 0.66, x: 0, z: 0 },
  { az: 34, el: 22, dist: 9.3, y: 0.82, x: 0, z: 0 },
  { az: -52, el: 9, dist: 8.6, y: 0.66, x: 0, z: 0 },
];

/** The entrance: headlights in the dark, three cars in from the far left one after another, then the studio lights. */
const ARRIVE = 2.9;
const RUN_UP = 24;

/**
 * Where the other two park, each in its own lane beside the sports car. `delay` holds them back
 * on the way in, `leave` is the stretch of the first chapter in which they drive off.
 */
const COMPANIONS = [
  { model: "landCruiser", x: -3, z: 2.5, delay: 0.45, leave: [0.1, 0.62] },
  { model: "swift", x: -2.3, z: -2.95, delay: 0.85, leave: [0.04, 0.56] },
] as const;
preloadCars("landCruiser", "swift");
const DRIVE_OFF = 17;
const LAST_IN = ARRIVE + COMPANIONS[1].delay;

/** Distance still to cover, easing to a stop, with the nose dip under braking that then settles. */
function arrival(time: number) {
  const roll = RUN_UP * Math.max(0, 1 - time / ARRIVE) ** 3;
  const since = time - ARRIVE;
  const dip = since > 0 ? Math.exp(-since * 4.5) * Math.cos(since * 9) : ramp(time, ARRIVE * 0.35, ARRIVE * 0.95);
  return { roll, pitch: -0.016 * dip };
}

/** The headlamps' flare, and the light they throw on the floor ahead. */
function Beams({ model, strength }: { model: ModelName; strength: { value: number } }) {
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
  const flare = useMemo(() => new THREE.SpriteMaterial({ map: flareTexture(), blending: THREE.AdditiveBlending, depthWrite: false }), []);
  useEffect(
    () => () => {
      material.dispose();
      flare.map?.dispose();
      flare.dispose();
    },
    [material, flare]
  );
  const group = useRef<THREE.Group>(null);
  useFrame(() => {
    if (group.current) group.current.visible = strength.value > 0.005;
    flare.opacity = Math.min(1, strength.value * 1.3);
  });
  const { half, lamp: [x, y, z] } = MODELS[model];
  return (
    <group ref={group}>
      <mesh material={material} position={[half + 2.9, 0.006, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[6.4, 4.2]} />
      </mesh>
      {[z, -z].map((side) => <sprite key={side} material={flare} position={[x, y, side]} scale={0.62} />)}
    </group>
  );
}

/** Spot on the floor just ahead of each nose, where its caption sits. */
const CAPTION_SPOTS = [MODELS.lamborghini, ...COMPANIONS.map(({ model }) => MODELS[model])].map(({ half }) => half + 0.3);
const spot = new THREE.Vector3();

type RigProps = {
  input: React.RefObject<HeroInput>;
  /** Captions to keep under the parked cars, in the order above. */
  captions: React.RefObject<(HTMLElement | null)[]>;
  /** Body colours, in the same order. */
  paints: readonly string[];
  reduced: boolean;
};

function Rig({ input, captions, paints, reduced }: RigProps) {
  const stand = useRef<THREE.Group>(null);
  const car = useRef<THREE.Group>(null);
  const state = useMemo<CarState>(() => ({ xray: 0, explode: 0, lamps: 0, travel: 0, pitch: 0 }), []);
  const smooth = useRef({ chapter: 0, yaw: 0, time: 0 });
  const beams = useMemo(() => ({ value: 0 }), []);
  const others = useRef<(THREE.Group | null)[]>([]);
  const otherStates = useMemo(() => COMPANIONS.map((): CompanionState => ({ lamps: 0, travel: 0, pitch: 0 })), []);
  const otherBeams = useMemo(() => COMPANIONS.map(() => ({ value: 0 })), []);
  const chapterSpeed = useRef(0);
  const yawSpeed = useRef(0);

  useFrame(({ camera, size, scene }, rawDt) => {
    if (!isReady(scene)) return;
    const dt = Math.min(rawDt, 0.05);
    const s = smooth.current;
    if (reduced) s.time = 10;
    else if (s.time === 10) s.time = 0; // animations were just switched on: play the entrance
    else s.time = Math.min(s.time + dt, 9);
    s.chapter = follow(s.chapter, input.current.chapter, chapterSpeed, 0.3, dt);
    s.yaw = follow(s.yaw, input.current.yaw, yawSpeed, 0.22, dt);
    const c = s.chapter;

    const { roll, pitch } = arrival(s.time);
    state.pitch = reduced ? 0 : pitch;
    scene.environmentIntensity = 0.06 + ramp(s.time, ARRIVE * 0.38, LAST_IN + 0.2) * 0.94;
    state.lamps = ramp(s.time, 0, 0.15) * (1 - ramp(c, 0.9, 1.2)) + ramp(c, 2.5, 2.9);
    beams.value = (0.75 - ramp(s.time, ARRIVE * 0.6, LAST_IN + 0.4) * 0.6) * state.lamps;
    state.xray = ramp(c, 0.6, 1.4) * (1 - ramp(c, 2.3, 2.85));
    state.explode = ramp(c, 1.45, 2) * (1 - ramp(c, 2.1, 2.5));
    state.travel = ramp(c, 2.4, 3) * 0.5 - roll;

    if (car.current) {
      car.current.position.x = -roll;
    }
    if (stand.current) stand.current.rotation.y = s.yaw;

    COMPANIONS.forEach(({ x, delay, leave }, i) => {
      const group = others.current[i];
      if (!group) return;
      const time = Math.max(0, s.time - delay);
      const inbound = arrival(time);
      const gone = Math.min(1, Math.max(0, (c - leave[0]) / (leave[1] - leave[0])));
      const out = DRIVE_OFF * gone * gone; // pulls away gently, then gathers speed
      const look = otherStates[i];
      group.visible = gone < 1 && (time > 0 || reduced); // each appears as its headlights come on
      group.position.x = x - inbound.roll + out;
      look.travel = out - inbound.roll;
      look.pitch = reduced ? 0 : inbound.pitch + 0.02 * ramp(gone, 0, 0.12) * (1 - ramp(gone, 0.3, 0.8)); // nose lifts as it sets off
      look.lamps = ramp(time, 0, 0.15);
      otherBeams[i].value = 0.75 * (1 - ramp(s.time, ARRIVE * 0.6, LAST_IN + 0.4));
    });

    const tall = size.width / size.height <= 1.05;
    const from = (k: number) => (k === 0 && tall ? LINE_UP_TALL : SHOTS[k]);
    const i = Math.min(SHOTS.length - 2, Math.floor(c));
    const t = ease(Math.min(1, Math.max(0, c - i)));
    const mix = (key: keyof Shot) => THREE.MathUtils.lerp(from(i)[key], SHOTS[i + 1][key], t);
    const az = THREE.MathUtils.degToRad(mix("az"));
    const el = THREE.MathUtils.degToRad(mix("el"));
    const aspect = size.width / size.height;
    const wide = !tall;
    // Beside the copy there is room for three cars only on a wide window, so step back on smaller ones.
    const dist = mix("dist") * (wide ? Math.max(1, 1.62 / aspect, 1 + (1400 / size.width - 1) * (1 - ramp(c, 0, 1))) : Math.min(2.1, 1.12 / aspect));
    const y = mix("y");
    const x = mix("x");
    const z = mix("z");
    camera.position.set(x + Math.sin(az) * Math.cos(el) * dist, y + Math.sin(el) * dist, z + Math.cos(az) * Math.cos(el) * dist);
    camera.lookAt(x, y, z);
    // Keep the car clear of the copy: to the right on wide screens, up on tall ones.
    (camera as THREE.PerspectiveCamera).setViewOffset(
      size.width,
      size.height,
      wide ? -size.width * 0.195 : 0,
      wide ? -size.height * 0.02 : size.height * (0.2 + 0.06 * (1 - ramp(c, 0, 1))),
      size.width,
      size.height
    );

    // Captions belong to the line-up: they fade once the story starts or the cars are turned away.
    camera.updateMatrixWorld();
    const turn = Math.abs(Math.atan2(Math.sin(s.yaw), Math.cos(s.yaw)));
    captions.current.forEach((el, k) => {
      const group = k ? others.current[k - 1] : car.current;
      if (!el || !group) return;
      const parked = ARRIVE + (k ? COMPANIONS[k - 1].delay : 0);
      const shown = ramp(s.time, parked - 0.2, parked + 0.5) * (1 - ramp(c, 0.03, 0.14)) * (1 - ramp(turn, 0.12, 0.4));
      el.style.opacity = shown.toFixed(3);
      el.style.visibility = shown > 0.02 ? "visible" : "hidden";
      if (shown < 0.02) return;
      group.updateWorldMatrix(true, false);
      group.localToWorld(spot.set(CAPTION_SPOTS[k], 0, 0)).project(camera);
      const half = el.offsetWidth / 2 + 12;
      const left = Math.min(size.width - half, Math.max(half, (spot.x * 0.5 + 0.5) * size.width));
      el.style.transform = `translate(${left.toFixed(1)}px, ${((0.5 - spot.y * 0.5) * size.height).toFixed(1)}px) translateX(-50%)`;
    });
  });

  return (
    <group ref={stand}>
      <group ref={car}>
        <Car state={state} paint={paints[0]} />
        <Beams model="lamborghini" strength={beams} />
      </group>
      {COMPANIONS.map(({ model, z }, i) => (
        <group key={model} ref={(el) => { others.current[i] = el; }} position-z={z}>
          <Companion model={model} paint={paints[i + 1]} state={otherStates[i]} />
          <Beams model={model} strength={otherBeams[i]} />
        </group>
      ))}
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
