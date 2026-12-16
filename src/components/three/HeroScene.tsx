"use client";
import { memo, useMemo, useRef } from "react";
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

type RigProps = { input: React.RefObject<HeroInput>; paint: string; reduced: boolean };

function Rig({ input, paint, reduced }: RigProps) {
  const car = useRef<THREE.Group>(null);
  const state = useMemo<CarState>(() => ({ xray: 0, explode: 0, lamps: 0, wheelSpin: 0 }), []);
  const smooth = useRef({ chapter: 0, yaw: 0, time: 0 });
  const chapterSpeed = useRef(0);
  const yawSpeed = useRef(0);

  useFrame(({ camera, size, scene }, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const s = smooth.current;
    s.time = reduced ? 10 : s.time + dt;
    s.chapter = follow(s.chapter, input.current.chapter, chapterSpeed, 0.3, dt);
    s.yaw = follow(s.yaw, input.current.yaw, yawSpeed, 0.22, dt);
    const c = s.chapter;

    // Opening: lamps first, then the studio lights come up.
    scene.environmentIntensity = 0.05 + ramp(s.time, 0.7, 2.3) * 0.95;
    state.lamps = ramp(s.time, 0.15, 0.5) * (1 - ramp(c, 0.9, 1.2)) + ramp(c, 2.5, 2.9);
    const roll = (1 - ramp(s.time, 0, 2.2)) * 1.4;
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
