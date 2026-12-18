"use client";
import { memo, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Car, ENGINE, type CarState } from "./Car";
import { buildEngine, buildSystems, type SystemName } from "./carParts";
import { follow, isReady, Stage } from "./Stage";

export type V3 = [number, number, number];
/** A camera angle on the car. az 0 looks at its side, 90 at its nose. */
export type Shot = { focus: V3; az: number; el: number; dist: number };
export type ScenePart = { system: SystemName | "engine"; spot: V3; shot: Shot };
export type PartsInput = {
  /** the part on show, by its place in the list, or null for all of them */
  pick: number | null;
  /** extra turn from dragging, in radians */
  yaw: number;
  dragging: boolean;
};

const OVERVIEW: Shot = { focus: [0, 0.45, 0], az: 38, el: 24, dist: 6.4 };
const GLOW = "#63d6ff";

/** The whole car built once: the line-drawing body and running gear, plus a glowing copy of each system. */
let systems: ReturnType<typeof buildAll> | undefined;
const buildAll = () => ({ ...buildSystems(), engine: buildEngine() });

type Props = {
  parts: ScenePart[];
  input: React.RefObject<PartsInput>;
  /** numbered markers over each part, in the order of `parts` */
  markers: React.RefObject<(HTMLElement | null)[]>;
  reduced: boolean;
};

function Rig({ parts, input, markers, reduced }: Props) {
  const geometry = (systems ??= buildAll());
  const glows = useMemo(
    () =>
      parts.map(() => new THREE.MeshBasicMaterial({ color: GLOW, transparent: true, opacity: 0, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending })),
    [parts]
  );
  useEffect(() => () => glows.forEach((m) => m.dispose()), [glows]);
  const groups = useRef<(THREE.Group | null)[]>([]);
  // A still car, drawn as lines so the parts show through.
  const car = useMemo<CarState>(() => ({ xray: 1, explode: 0, lamps: 0, travel: 0 }), []);

  const cam = useRef({ x: OVERVIEW.focus[0], y: OVERVIEW.focus[1], z: OVERVIEW.focus[2], az: OVERVIEW.az, el: OVERVIEW.el, dist: OVERVIEW.dist, yaw: 0, lift: 0 });
  const speeds = useMemo(() => Object.fromEntries(Object.keys(cam.current).map((k) => [k, { current: 0 }])) as Record<keyof typeof cam.current, { current: number }>, []);
  const shown = useRef(parts.map(() => 0));
  const spot = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ camera, size, scene, clock }, rawDt) => {
    if (!isReady(scene)) return;
    const dt = Math.min(rawDt, 0.05);
    const { pick, dragging } = input.current;
    // With nothing picked the car turns slowly on its own, until someone drags it.
    if (pick === null && !dragging && !reduced) input.current.yaw += dt * 0.12;

    const shot = pick === null ? OVERVIEW : parts[pick].shot;
    const c = cam.current;
    const ease = 0.45;
    c.x = follow(c.x, shot.focus[0], speeds.x, ease, dt);
    c.y = follow(c.y, shot.focus[1], speeds.y, ease, dt);
    c.z = follow(c.z, shot.focus[2], speeds.z, ease, dt);
    c.az = follow(c.az, shot.az, speeds.az, ease, dt);
    c.el = follow(c.el, shot.el, speeds.el, ease, dt);
    c.dist = follow(c.dist, shot.dist, speeds.dist, ease, dt);
    c.yaw = dragging ? input.current.yaw : follow(c.yaw, input.current.yaw, speeds.yaw, 0.25, dt);

    const aspect = size.width / size.height;
    const dist = c.dist * Math.max(1, 1.45 / aspect); // narrow frames step back so the part still fits
    const az = THREE.MathUtils.degToRad(c.az) + c.yaw;
    const el = THREE.MathUtils.degToRad(c.el);
    camera.position.set(c.x + Math.sin(az) * Math.cos(el) * dist, c.y + Math.sin(el) * dist, c.z + Math.cos(az) * Math.cos(el) * dist);
    camera.lookAt(c.x, c.y, c.z);
    // A picked part's card covers the bottom of the frame, so lift the view to keep the part above it.
    c.lift = follow(c.lift, pick === null ? 0 : 0.16, speeds.lift, ease, dt);
    (camera as THREE.PerspectiveCamera).setViewOffset(size.width, size.height, 0, size.height * c.lift, size.width, size.height);
    camera.updateMatrixWorld();

    // The picked part glows and pulses; with none picked, every part glows softly.
    const pulse = 0.78 + Math.sin(clock.elapsedTime * 3.2) * 0.22;
    parts.forEach((p, i) => {
      const target = pick === null ? 0.32 : pick === i ? pulse : 0;
      shown.current[i] += (target - shown.current[i]) * Math.min(1, dt * 7);
      const o = shown.current[i];
      glows[i].opacity = o;
      const g = groups.current[i];
      if (g) g.visible = o > 0.01;

      const el = markers.current[i];
      if (!el) return;
      const visible = pick === null || pick === i;
      spot.set(...p.spot).project(camera);
      const behind = spot.z > 1;
      el.style.opacity = visible && !behind ? "1" : "0";
      el.style.pointerEvents = visible && !behind ? "auto" : "none";
      el.style.transform = `translate(${((spot.x * 0.5 + 0.5) * size.width).toFixed(1)}px, ${((0.5 - spot.y * 0.5) * size.height).toFixed(1)}px) translate(-50%, -50%)`;
    });
  });

  return (
    <group>
      <Car state={car} paint="#e6eaee" />
      {parts.map((p, i) => (
        <group key={p.system} ref={(el) => { groups.current[i] = el; }} position={p.system === "engine" ? ENGINE : [0, 0, 0]} visible={false}>
          {Object.entries(geometry[p.system]).map(([finish, g]) => (
            <mesh key={finish} geometry={g} material={glows[i]} renderOrder={10} frustumCulled={false} />
          ))}
        </group>
      ))}
    </group>
  );
}

export default memo(function PartsScene({ active, ...rig }: Props & { active: boolean }) {
  return (
    <Stage active={active}>
      <Rig {...rig} />
    </Stage>
  );
});
