"use client";
import { memo, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Car, type CarState } from "./Car";
import { Companion, type CompanionState } from "./Companion";
import { MODELS, preloadCars, type ModelName } from "./carModels";
import { flareTexture } from "./carTextures";
import { ease, follow, isReady, ramp, Stage, useStillness } from "./Stage";

export type HeroInput = {
  /** scroll position through the story, 0 to 3 (one unit per chapter) */
  chapter: number;
  /** extra rotation from dragging, in radians */
  yaw: number;
  /** the car a visitor picked by colour (0 sedan, 1 SUV, 2 hatchback), or null to show all three */
  pick: number | null;
};

type Shot = { az: number; el: number; dist: number; y: number; x: number; z: number };
// Camera angle for each chapter. az 0 looks at the car's side, 90 at its nose; x and z are the spot it looks at.
const LINE_UP: Shot = { az: 73, el: 8, dist: 13.2, y: 0.78, x: -1, z: -0.15 };
const LINE_UP_TALL: Shot = { az: 73, el: 9, dist: 15.2, y: 0.78, x: -1, z: 0 };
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
 * Where the other two park, each in its own lane beside the sedan. `delay` holds them back
 * on the way in, `leave` is the stretch of the first chapter in which they drive off.
 */
const COMPANIONS = [
  { model: "landCruiser", x: -3, z: 2.4, delay: 0.45, leave: [0.1, 0.62] },
  { model: "mini", x: -2, z: -3.2, delay: 0.85, leave: [0.04, 0.56] },
] as const;
preloadCars("landCruiser", "mini");

/** Where each car parks on the floor, sedan first: the camera moves in on the one that was picked. */
const PARKED = [{ x: 0, z: 0 }, ...COMPANIONS.map(({ x, z }) => ({ x, z }))];
/** Past this distance along its lane a car is out of shot; one that comes back starts from BEHIND. */
const GONE = 16;
const BEHIND = -14;
const FAR = 40;
/** How far into the story (in chapters) a picked car stays before the sedan takes over. */
const PICK_HOLD = 0.5;

/** One car's run along its lane: 0 is parked, positive is driven off ahead, negative is still coming in. */
type Lane = { pos: number; speed: { current: number }; lastSpeed: number; pitch: number };

/** Drives a lane towards parked or away, and gives the nose lift or dip that goes with the speed change. */
function driveLane(lane: Lane, wanted: boolean, reduced: boolean, dt: number) {
  if (reduced || dt <= 0) {
    lane.pos = wanted ? 0 : GONE;
    lane.speed.current = 0;
    lane.pitch = 0;
    return;
  }
  if (wanted && lane.pos >= GONE) {
    lane.pos = BEHIND; // already out of shot: come back in from behind rather than reversing
    lane.speed.current = 0;
  }
  lane.pos = follow(lane.pos, wanted ? 0 : FAR, lane.speed, wanted ? 0.75 : 1.4, dt);
  if (!wanted && lane.pos >= GONE) {
    lane.pos = GONE;
    lane.speed.current = 0;
  }
  // Accelerating lifts the nose, braking dips it.
  const accel = (lane.speed.current - lane.lastSpeed) / dt;
  lane.lastSpeed = lane.speed.current;
  const target = Math.max(-0.018, Math.min(0.02, accel * 0.0012));
  lane.pitch += (target - lane.pitch) * Math.min(1, dt * 8);
}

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
const CAPTION_SPOTS = [MODELS.bmw, ...COMPANIONS.map(({ model }) => MODELS[model])].map(({ half }) => half + 0.3);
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
  const lanes = useMemo(() => PARKED.map((): Lane => ({ pos: 0, speed: { current: 0 }, lastSpeed: 0, pitch: 0 })), []);
  // Where the camera looks while a single car is picked, and how far it has moved in on it (0 to 1).
  const focus = useRef({ x: LINE_UP.x, z: LINE_UP.z, amount: 0 });
  const focusSpeed = useMemo(() => ({ x: { current: 0 }, z: { current: 0 }, amount: { current: 0 } }), []);
  const settle = useStillness();

  useFrame(({ camera, size, scene, gl }, rawDt) => {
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
    // Which cars belong on the floor. In the line-up: the picked one, or all three. Once the
    // story starts only the sedan stays, and it drives back in if it had been sent away.
    const pick = input.current.pick;
    // A picked car holds the floor for the first half screen of scrolling, so reaching the swatches does not undo the pick.
    const inLineUp = (k: number) => pick === null || pick === k;
    const lineUpEnds = (k: number) => (pick === k ? PICK_HOLD : COMPANIONS[k - 1].leave[0] + 0.04);
    lanes.forEach((lane, k) => {
      const wanted = k === 0 ? inLineUp(0) || c > PICK_HOLD : inLineUp(k) && c < lineUpEnds(k);
      driveLane(lane, wanted, reduced, dt);
    });

    const sedan = lanes[0];
    state.travel = ramp(c, 2.4, 3) * 0.5 - roll + sedan.pos;
    state.pitch += reduced ? 0 : sedan.pitch;

    if (car.current) {
      car.current.position.x = -roll + sedan.pos;
      car.current.visible = sedan.pos < GONE;
    }
    if (stand.current) stand.current.rotation.y = s.yaw;

    COMPANIONS.forEach(({ x, delay }, i) => {
      const group = others.current[i];
      if (!group) return;
      const lane = lanes[i + 1];
      const time = Math.max(0, s.time - delay);
      const inbound = arrival(time);
      const look = otherStates[i];
      group.visible = lane.pos < GONE && (time > 0 || reduced); // each appears as its headlights come on
      group.position.x = x - inbound.roll + lane.pos;
      look.travel = lane.pos - inbound.roll;
      look.pitch = reduced ? 0 : inbound.pitch + lane.pitch;
      look.lamps = ramp(time, 0, 0.15);
      otherBeams[i].value = 0.75 * (1 - ramp(s.time, ARRIVE * 0.6, LAST_IN + 0.4));
    });

    // Move in on the picked car while the line-up is on screen; let go as the story starts.
    const f = focus.current;
    if (pick !== null) {
      f.x = reduced ? PARKED[pick].x : follow(f.x, PARKED[pick].x, focusSpeed.x, 0.5, dt);
      f.z = reduced ? PARKED[pick].z : follow(f.z, PARKED[pick].z, focusSpeed.z, 0.5, dt);
    }
    f.amount = reduced ? (pick === null ? 0 : 1) : follow(f.amount, pick === null ? 0 : 1, focusSpeed.amount, 0.5, dt);
    const closeIn = f.amount * (1 - ramp(c, PICK_HOLD - 0.1, PICK_HOLD + 0.4));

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
    const lineUpDist = mix("dist") * (wide ? Math.max(1, 1.62 / aspect, 1 + (1440 / size.width - 1) * 1.25 * (1 - ramp(c, 0, 1))) : Math.min(2.1, 1.12 / aspect));
    // One car needs much less room than three.
    const dist = lineUpDist * THREE.MathUtils.lerp(1, 0.62, closeIn);
    const y = mix("y");
    const x = THREE.MathUtils.lerp(mix("x"), f.x, closeIn);
    const z = THREE.MathUtils.lerp(mix("z"), f.z, closeIn);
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
      const away = 1 - ramp(Math.abs(lanes[k].pos), 0.1, 1.2); // a car on the move loses its caption
      const shown = ramp(s.time, parked - 0.2, parked + 0.5) * (1 - ramp(c, 0.03, 0.14)) * (1 - ramp(turn, 0.12, 0.4)) * away;
      el.style.opacity = shown.toFixed(3);
      el.style.visibility = shown > 0.02 ? "visible" : "hidden";
      if (shown < 0.02) return;
      group.updateWorldMatrix(true, false);
      group.localToWorld(spot.set(CAPTION_SPOTS[k], 0, 0)).project(camera);
      const half = el.offsetWidth / 2 + 12;
      const left = Math.min(size.width - half, Math.max(half, (spot.x * 0.5 + 0.5) * size.width));
      el.style.transform = `translate(${left.toFixed(1)}px, ${((0.5 - spot.y * 0.5) * size.height).toFixed(1)}px) translateX(-50%)`;
    });

    // Once the cars have parked and nobody is scrolling, dragging or picking, stop redrawing the same picture.
    const { chapter, yaw } = input.current;
    settle(scene, [s.time, c, s.yaw, chapter, yaw, pick ?? -1, f.x, f.z, f.amount, ...lanes.flatMap((l) => [l.pos, l.pitch]), size.width, size.height, gl.getPixelRatio(), reduced ? 1 : 0]);
  });

  return (
    <group ref={stand}>
      <group ref={car}>
        <Car state={state} paint={paints[0]} />
        <Beams model="bmw" strength={beams} />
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
