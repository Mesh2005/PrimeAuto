"use client";
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/*
 * Effects that play around the car, one set per buying step. Each reads its step's weight from
 * `fx.w` (1 while that step is in view, fading to 0 either side) and `fx.time`, which stops while
 * motion is reduced. Everything is unlit and additive, so it glows against the navy studio.
 */

export type Fx = { w: number[]; time: number; scanX: number };

const CYAN = new THREE.Color("#3eb6e8");
const PALE = new THREE.Color("#bfeaff");

function glow(color: THREE.Color, opacity = 1) {
  return new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide });
}
function lines(color: THREE.Color) {
  return new THREE.LineBasicMaterial({ color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
}
/** Disposes the given materials and geometries when the component leaves. */
function useDispose(...things: { dispose(): void }[]) {
  useEffect(() => () => things.forEach((t) => t.dispose()), [things]);
}

/** Step 1, choosing: a blueprint grid on the floor and a turntable ring with spec ticks. */
function Blueprint({ fx }: { fx: Fx }) {
  const group = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Group>(null);
  const grid = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uW: { value: 0 } },
        vertexShader: "varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",
        fragmentShader: `varying vec2 vP; uniform float uW;
          void main(){ vec2 g = abs(fract(vP*2.-.5)-.5)/fwidth(vP*2.); float l = 1.-min(min(g.x,g.y),1.);
          float fade = smoothstep(6.,1.5,length(vP)); gl_FragColor = vec4(.24,.71,.91, l*fade*.55*uW); }`,
      }),
    []
  );
  const plane = useMemo(() => new THREE.PlaneGeometry(14, 14), []);
  const band = useMemo(() => new THREE.RingGeometry(3.15, 3.22, 96), []);
  const inner = useMemo(() => new THREE.RingGeometry(2.9, 2.93, 96), []);
  const tick = useMemo(() => new THREE.PlaneGeometry(0.05, 0.22), []);
  const bright = useMemo(() => glow(CYAN), []);
  const soft = useMemo(() => glow(CYAN, 0.5), []);
  useDispose(grid, plane, band, inner, tick, bright, soft);

  useFrame(() => {
    const w = fx.w[0];
    if (group.current) group.current.visible = w > 0.01;
    grid.uniforms.uW.value = w;
    bright.opacity = w * 0.9;
    soft.opacity = w * 0.45;
    if (ring.current) ring.current.rotation.z = fx.time * 0.25;
  });

  return (
    <group ref={group}>
      <mesh geometry={plane} material={grid} rotation-x={-Math.PI / 2} position-y={0.004} />
      <group ref={ring} rotation-x={-Math.PI / 2} position-y={0.01}>
        <mesh geometry={band} material={bright} />
        <mesh geometry={inner} material={soft} />
        {Array.from({ length: 36 }, (_, i) => {
          const a = (i / 36) * Math.PI * 2;
          return <mesh key={i} geometry={tick} material={i % 9 === 0 ? bright : soft} position={[Math.cos(a) * 3.4, Math.sin(a) * 3.4, 0]} rotation-z={a + Math.PI / 2} scale={i % 9 === 0 ? [1.6, 1.8, 1] : 1} />;
        })}
      </group>
    </group>
  );
}

/** Step 2, verification: a scanner gate that sweeps along the car; the paint appears behind it. */
function Scanner({ fx }: { fx: Fx }) {
  const group = useRef<THREE.Group>(null);
  const sheet = useMemo(() => new THREE.PlaneGeometry(2.7, 1.85), []);
  const frame = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(0.06, 1.95, 2.8)), []);
  const beam = useMemo(() => new THREE.PlaneGeometry(0.06, 2.8), []);
  const sheetMat = useMemo(() => glow(CYAN, 0.12), []);
  const frameMat = useMemo(() => lines(PALE), []);
  const beamMat = useMemo(() => glow(PALE), []);
  useDispose(sheet, frame, beam, sheetMat, frameMat, beamMat);

  useFrame(() => {
    const w = fx.w[1];
    const g = group.current;
    if (!g) return;
    g.visible = w > 0.01;
    g.position.x = fx.scanX;
    sheetMat.opacity = w * 0.16;
    frameMat.opacity = w;
    beamMat.opacity = w * (0.6 + Math.sin(fx.time * 12) * 0.25);
  });

  return (
    <group ref={group}>
      <mesh geometry={sheet} material={sheetMat} rotation-y={Math.PI / 2} position-y={0.95} />
      <lineSegments geometry={frame} material={frameMat} position-y={0.98} />
      <mesh geometry={beam} material={beamMat} rotation-x={-Math.PI / 2} position-y={0.012} />
    </group>
  );
}

/** Step 3, confirmed: a tick above the roof and rings pulsing out across the floor. */
function Confirmed({ fx }: { fx: Fx }) {
  const group = useRef<THREE.Group>(null);
  const tickGroup = useRef<THREE.Group>(null);
  const rings = useRef<(THREE.Mesh | null)[]>([]);
  const tick = useMemo(() => {
    const path = new THREE.CurvePath<THREE.Vector3>();
    path.add(new THREE.LineCurve3(new THREE.Vector3(-0.32, 0.02, 0), new THREE.Vector3(-0.08, -0.24, 0)));
    path.add(new THREE.LineCurve3(new THREE.Vector3(-0.08, -0.24, 0), new THREE.Vector3(0.38, 0.3, 0)));
    return new THREE.TubeGeometry(path, 32, 0.055, 10);
  }, []);
  const disc = useMemo(() => new THREE.RingGeometry(0.5, 0.56, 64), []);
  const badge = useMemo(() => new THREE.CircleGeometry(0.52, 64), []);
  const ring = useMemo(() => new THREE.RingGeometry(1, 1.04, 96), []);
  const tickMat = useMemo(() => glow(new THREE.Color("#7dffb0")), []);
  const discMat = useMemo(() => glow(new THREE.Color("#7dffb0")), []);
  const badgeMat = useMemo(() => glow(new THREE.Color("#0d6b3a"), 0.5), []);
  const ringMats = useMemo(() => [glow(CYAN), glow(CYAN)], []);
  useDispose(tick, disc, badge, ring, tickMat, discMat, badgeMat, ...ringMats);

  useFrame(() => {
    const w = fx.w[2];
    if (group.current) group.current.visible = w > 0.01;
    tickMat.opacity = w;
    discMat.opacity = w * 0.9;
    badgeMat.opacity = w * 0.35;
    const t = tickGroup.current;
    if (t) {
      t.position.y = 2.35 + Math.sin(fx.time * 1.6) * 0.08;
      t.rotation.y = Math.sin(fx.time * 0.8) * 0.5;
      t.scale.setScalar(0.6 + w * 0.4);
    }
    rings.current.forEach((m, i) => {
      if (!m) return;
      const p = (fx.time * 0.45 + i * 0.5) % 1;
      m.scale.setScalar(2.2 + p * 3.2);
      ringMats[i].opacity = w * (1 - p) * 0.8;
    });
  });

  return (
    <group ref={group}>
      <group ref={tickGroup}>
        <mesh geometry={badge} material={badgeMat} />
        <mesh geometry={disc} material={discMat} />
        <mesh geometry={tick} material={tickMat} />
      </group>
      {ringMats.map((m, i) => (
        <mesh key={i} ref={(el) => { rings.current[i] = el; }} geometry={ring} material={m} rotation-x={-Math.PI / 2} position-y={0.01} />
      ))}
    </group>
  );
}

/** A paper document drawn once: header bar, text lines, a stamp and a tick. */
function documentTexture() {
  const c = document.createElement("canvas");
  c.width = 160;
  c.height = 208;
  const g = c.getContext("2d")!;
  g.fillStyle = "#f4f8fb";
  g.fillRect(0, 0, 160, 208);
  g.fillStyle = "#062a5c";
  g.fillRect(0, 0, 160, 30);
  g.fillStyle = "#b8c7d6";
  for (let i = 0; i < 7; i++) g.fillRect(16, 46 + i * 16, i % 3 === 2 ? 80 : 128, 6);
  g.strokeStyle = "#12813f";
  g.lineWidth = 7;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(104, 172);
  g.lineTo(118, 186);
  g.lineTo(142, 158);
  g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Step 4, prep and documentation: papers circling the car and a packing crate rising around it. */
function Prep({ fx }: { fx: Fx }) {
  const group = useRef<THREE.Group>(null);
  const papers = useRef<THREE.Group>(null);
  const crate = useRef<THREE.Group>(null);
  const texture = useMemo(documentTexture, []);
  const card = useMemo(() => new THREE.PlaneGeometry(0.62, 0.8), []);
  const cardMat = useMemo(() => new THREE.MeshBasicMaterial({ map: texture, transparent: true, side: THREE.DoubleSide, toneMapped: false }), [texture]);
  const box = useMemo(() => new THREE.BoxGeometry(5.6, 1.9, 3.3), []);
  const edges = useMemo(() => new THREE.EdgesGeometry(box), [box]);
  const slats = useMemo(() => {
    const pts: number[] = [];
    for (let i = 1; i < 7; i++) {
      const x = -2.8 + i * 0.8;
      pts.push(x, -0.95, 1.65, x, 0.95, 1.65, x, -0.95, -1.65, x, 0.95, -1.65);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);
  const faceMat = useMemo(() => glow(CYAN, 0.06), []);
  const edgeMat = useMemo(() => lines(PALE), []);
  const slatMat = useMemo(() => lines(CYAN), []);
  useDispose(texture, card, cardMat, box, edges, slats, faceMat, edgeMat, slatMat);

  useFrame(() => {
    const w = fx.w[3];
    if (group.current) group.current.visible = w > 0.01;
    cardMat.opacity = w;
    if (papers.current) {
      papers.current.rotation.y = fx.time * 0.35;
      papers.current.children.forEach((p, i) => {
        p.position.y = 2.05 + Math.sin(fx.time * 1.3 + i * 2.1) * 0.12;
        p.rotation.y = -fx.time * 0.35 + (i * Math.PI * 2) / 3 + Math.PI / 2;
      });
    }
    // The crate builds upwards from the floor as the step comes into view.
    const rise = Math.min(1, Math.max(0, (w - 0.25) / 0.75));
    if (crate.current) {
      crate.current.scale.y = Math.max(0.001, rise);
      crate.current.position.y = (1.9 * rise) / 2;
    }
    faceMat.opacity = rise * 0.07;
    edgeMat.opacity = rise * 0.9;
    slatMat.opacity = rise * 0.4;
  });

  return (
    <group ref={group}>
      <group ref={papers}>
        {[0, 1, 2].map((i) => {
          const a = (i * Math.PI * 2) / 3;
          return <mesh key={i} geometry={card} material={cardMat} position={[Math.cos(a) * 3.1, 2, Math.sin(a) * 3.1]} />;
        })}
      </group>
      <group ref={crate}>
        <mesh geometry={box} material={faceMat} />
        <lineSegments geometry={edges} material={edgeMat} />
        <lineSegments geometry={slats} material={slatMat} />
      </group>
    </group>
  );
}

/** Step 5, ship and track: a container rises round the car, and a tracker light runs along a route to a pulsing destination. */
const ORANGE = new THREE.Color("#ff9d1a");
const ROUTE = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-2.75, 0.05, 0), new THREE.Vector3(0, 7.6, 0), new THREE.Vector3(3.05, 0.04, 0));
const ROUTE_DOTS = 30;

function Shipping({ fx }: { fx: Fx }) {
  const group = useRef<THREE.Group>(null);
  const box = useRef<THREE.Group>(null);
  const tracker = useRef<THREE.Group>(null);
  const dots = useRef<(THREE.Mesh | null)[]>([]);
  const endPulse = useRef<THREE.Mesh>(null);
  const startPulse = useRef<THREE.Mesh>(null);

  // A 20 ft container: edges, corrugated sides and the locking bars on its doors.
  const shell = useMemo(() => new THREE.BoxGeometry(5.7, 2.05, 2.5), []);
  const edges = useMemo(() => new THREE.EdgesGeometry(shell), [shell]);
  const ribs = useMemo(() => {
    const pts: number[] = [];
    for (let i = 1; i < 19; i++) {
      const x = -2.85 + i * 0.3;
      pts.push(x, -1.02, 1.25, x, 1.02, 1.25, x, -1.02, -1.25, x, 1.02, -1.25);
    }
    for (const z of [-0.85, -0.35, 0.35, 0.85]) pts.push(-2.85, -1.02, z, -2.85, 1.02, z);
    pts.push(-2.85, 0, -1.25, -2.85, 0, 1.25);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);
  const dot = useMemo(() => new THREE.SphereGeometry(0.035, 10, 8), []);
  const light = useMemo(() => new THREE.SphereGeometry(0.09, 20, 14), []);
  const halo = useMemo(() => new THREE.SphereGeometry(0.26, 20, 14), []);
  const ring = useMemo(() => new THREE.RingGeometry(0.22, 0.27, 48), []);

  const faceMat = useMemo(() => glow(ORANGE, 0.08), []);
  const edgeMat = useMemo(() => lines(ORANGE), []);
  const ribMat = useMemo(() => lines(ORANGE), []);
  const dotMats = useMemo(() => Array.from({ length: ROUTE_DOTS }, () => glow(PALE)), []);
  const lightMat = useMemo(() => glow(new THREE.Color("#ffffff")), []);
  const haloMat = useMemo(() => glow(CYAN, 0.4), []);
  const endMat = useMemo(() => glow(ORANGE), []);
  const endRingMat = useMemo(() => glow(ORANGE), []);
  const startRingMat = useMemo(() => glow(CYAN), []);
  useDispose(shell, edges, ribs, dot, light, halo, ring, faceMat, edgeMat, ribMat, ...dotMats, lightMat, haloMat, endMat, endRingMat, startRingMat);

  const points = useMemo(() => Array.from({ length: ROUTE_DOTS }, (_, i) => ROUTE.getPoint(i / (ROUTE_DOTS - 1))), []);
  const at = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const w = fx.w[4];
    if (group.current) group.current.visible = w > 0.01;

    // The container builds up from the floor as the step arrives.
    const rise = Math.min(1, Math.max(0, (w - 0.2) / 0.6));
    if (box.current) {
      box.current.scale.y = Math.max(0.001, rise);
      box.current.position.y = (2.05 * rise) / 2;
    }
    faceMat.opacity = rise * 0.08;
    edgeMat.opacity = rise * 0.95;
    ribMat.opacity = rise * 0.35;

    // The tracker runs the route, pauses at the destination, and sets off again; dots it has passed stay lit.
    const run = (fx.time * 0.32) % 1.25;
    const t = Math.min(1, run);
    ROUTE.getPoint(t, at);
    tracker.current?.position.copy(at);
    lightMat.opacity = w;
    haloMat.opacity = w * (0.35 + Math.sin(fx.time * 8) * 0.1);
    dotMats.forEach((m, i) => {
      const k = i / (ROUTE_DOTS - 1);
      m.opacity = w * (k <= t ? 0.95 : 0.28);
    });

    // The destination glows brighter while the tracker sits on it.
    const arrived = run > 1 ? 1 - (run - 1) / 0.25 : 0;
    endMat.opacity = w * (0.7 + arrived * 0.3);
    if (endPulse.current) {
      const p = (fx.time * 0.9) % 1;
      endPulse.current.scale.setScalar(1 + p * 2.2 + arrived * 1.2);
      endRingMat.opacity = w * (1 - p) * (0.6 + arrived * 0.4);
    }
    if (startPulse.current) {
      const p = (fx.time * 0.9 + 0.5) % 1;
      startPulse.current.scale.setScalar(1 + p * 1.6);
      startRingMat.opacity = w * (1 - p) * 0.7;
    }
  });

  const end = ROUTE.v2;
  return (
    <group ref={group}>
      <group ref={box}>
        <mesh geometry={shell} material={faceMat} />
        <lineSegments geometry={edges} material={edgeMat} />
        <lineSegments geometry={ribs} material={ribMat} />
      </group>
      {points.map((p, i) => (
        <mesh key={i} ref={(el) => { dots.current[i] = el; }} geometry={dot} material={dotMats[i]} position={p} />
      ))}
      <group ref={tracker}>
        <mesh geometry={halo} material={haloMat} />
        <mesh geometry={light} material={lightMat} />
      </group>
      <mesh ref={startPulse} geometry={ring} material={startRingMat} rotation-x={-Math.PI / 2} position={[ROUTE.v0.x, 0.012, 0]} />
      <mesh geometry={light} material={endMat} position={[end.x, end.y + 0.06, end.z]} scale={1.3} />
      <mesh ref={endPulse} geometry={ring} material={endRingMat} rotation-x={-Math.PI / 2} position={[end.x, end.y + 0.01, end.z]} />
    </group>
  );
}

/** All five steps' effects. */
export function StoryEffects({ fx }: { fx: Fx }) {
  return (
    <>
      <Blueprint fx={fx} />
      <Scanner fx={fx} />
      <Confirmed fx={fx} />
      <Prep fx={fx} />
      <Shipping fx={fx} />
    </>
  );
}
