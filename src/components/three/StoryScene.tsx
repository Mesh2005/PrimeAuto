"use client";
import { memo, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Car, type CarState } from "./Car";
import { ease, follow, Stage } from "./Stage";
import { CAR_PAINTS } from "@/lib/site";
import { StoryEffects, type Fx } from "./storyEffects";

const CYCLE = [CAR_PAINTS.red, CAR_PAINTS.white, CAR_PAINTS.black];

/** One resting view. Values in between are blended as the page scrolls. */
export type Pose = {
  /** camera angle in degrees: 0 faces the car's side, 90 its nose */
  az: number;
  el: number;
  dist: number;
  y: number;
  xray: number;
  explode: number;
  lamps: number;
};
type Props = { poses: Pose[]; chapter: React.RefObject<number>; reduced: boolean };

function Rig({ poses, chapter, reduced }: Props) {
  const state = useMemo<CarState>(() => ({ xray: poses[0].xray, explode: 0, lamps: 0, travel: 0 }), [poses]);
  const now = useRef(chapter.current);
  const speed = useRef(0);
  const fx = useMemo<Fx>(() => ({ w: poses.map(() => 0), time: 0, scanX: 0 }), [poses]);
  // Step 1 shows the paint choices in turn; every other step keeps the car red.
  const [paint, setPaint] = useState<string>(CAR_PAINTS.red);
  const shown = useRef(0);

  useFrame(({ camera, size, clock }, dt) => {
    const step = Math.min(dt, 0.05);
    now.current = follow(now.current, chapter.current, speed, 0.3, step);
    const i = Math.min(poses.length - 2, Math.max(0, Math.floor(now.current)));
    const t = ease(Math.min(1, Math.max(0, now.current - i)));
    const mix = (k: keyof Pose) => THREE.MathUtils.lerp(poses[i][k], poses[i + 1][k], t);

    // How much each step's effects show: 1 at that step, fading out half way to the next.
    if (!reduced) fx.time += step;
    fx.w.forEach((_, k) => (fx.w[k] = ease(Math.max(0, 1 - Math.abs(now.current - k) * 2))));
    const [choose, verify, confirm] = fx.w;

    // Verification sweeps the scanner to and fro; the paint shows where it has passed.
    state.xray = mix("xray") + verify * 0.5 * Math.sin(fx.time * 0.9);
    fx.scanX = THREE.MathUtils.lerp(2.95, -2.95, state.xray);
    state.explode = mix("explode");
    // Confirming flashes the lamps twice, like a car being locked.
    const beat = fx.time % 2.4;
    const flash = beat < 0.14 || (beat > 0.3 && beat < 0.44) ? 1 : 0;
    state.lamps = Math.max(mix("lamps"), confirm * flash);

    const next = choose > 0.5 && !reduced ? Math.floor(fx.time / 1.8) % CYCLE.length : 0;
    if (next !== shown.current) {
      shown.current = next;
      setPaint(CYCLE[next]);
    }

    const drift = reduced ? 0 : Math.sin(clock.elapsedTime * 0.35) * 5;
    const az = THREE.MathUtils.degToRad(mix("az") + drift);
    const el = THREE.MathUtils.degToRad(mix("el"));
    // Step back on narrow panels so the whole car, nose to tail, fits even in the side-on pose.
    const dist = mix("dist") * Math.max(1, 1.45 / (size.width / size.height));
    const y = mix("y");
    camera.position.set(Math.sin(az) * Math.cos(el) * dist, y + Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist);
    camera.lookAt(0, y, 0);
  });

  return (
    <>
      <Car state={state} paint={paint} />
      <StoryEffects fx={fx} />
    </>
  );
}

export default memo(function StoryScene({ active, ...rig }: Props & { active: boolean }) {
  return (
    <Stage active={active}>
      <Rig {...rig} />
    </Stage>
  );
});
