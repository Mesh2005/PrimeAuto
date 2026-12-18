"use client";
import { memo, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Car, type CarState } from "./Car";
import { ease, follow, Stage } from "./Stage";
import { CAR_PAINTS } from "@/lib/site";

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

  useFrame(({ camera, size, clock }, dt) => {
    now.current = follow(now.current, chapter.current, speed, 0.3, Math.min(dt, 0.05));
    const i = Math.min(poses.length - 2, Math.max(0, Math.floor(now.current)));
    const t = ease(Math.min(1, Math.max(0, now.current - i)));
    const mix = (k: keyof Pose) => THREE.MathUtils.lerp(poses[i][k], poses[i + 1][k], t);

    state.xray = mix("xray");
    state.explode = mix("explode");
    state.lamps = mix("lamps");

    const drift = reduced ? 0 : Math.sin(clock.elapsedTime * 0.35) * 5;
    const az = THREE.MathUtils.degToRad(mix("az") + drift);
    const el = THREE.MathUtils.degToRad(mix("el"));
    // Step back on narrow panels so the whole car, nose to tail, fits even in the side-on pose.
    const dist = mix("dist") * Math.max(1, 1.45 / (size.width / size.height));
    const y = mix("y");
    camera.position.set(Math.sin(az) * Math.cos(el) * dist, y + Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist);
    camera.lookAt(0, y, 0);
  });

  return <Car state={state} paint={CAR_PAINTS.red} />;
}

export default memo(function StoryScene({ active, ...rig }: Props & { active: boolean }) {
  return (
    <Stage active={active}>
      <Rig {...rig} />
    </Stage>
  );
});
