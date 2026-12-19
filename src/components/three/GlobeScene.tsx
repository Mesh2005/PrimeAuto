"use client";
import { startTransition, useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { compileGently, nextFrame } from "./prepare";
import { SettledCanvas } from "./SettledCanvas";
import dots from "@/lib/land-dots.json";
import { SITE } from "@/lib/site";

/** Our head office in Kurunegala, Sri Lanka, where every route sets off. */
const HOME = SITE.office;
export type Place = { lat: number; lng: number };
export type Route = Place & { region: number };
type GlobeProps = { routes: Route[]; region: number; focus: Place; reduced: boolean };

function toVec(lat: number, lng: number, r = 1) {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lng + 180);
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
}

function Arc({ route, active, reduced, index }: { route: Route; active: boolean; reduced: boolean; index: number }) {
  const { geometry, material } = useMemo(() => {
    const a = toVec(HOME.lat, HOME.lng);
    const b = toVec(route.lat, route.lng);
    const angle = a.angleTo(b);
    const axis = a.clone().cross(b).normalize();
    const pts = Array.from({ length: 49 }, (_, i) => {
      const t = i / 48;
      return a.clone().applyAxisAngle(axis, angle * t).multiplyScalar(1.004 + Math.sin(t * Math.PI) * Math.min(0.24, angle * 0.2));
    });
    return {
      geometry: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 96, 0.0052, 8),
      material: new THREE.ShaderMaterial({
        transparent: true,
        uniforms: { uT: { value: 0 }, uOn: { value: 0 } },
        vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
        fragmentShader: `varying vec2 vUv; uniform float uT, uOn;
          void main(){ float d = fract(vUv.x - uT); float pulse = smoothstep(.72, 1., d);
          vec3 c = mix(vec3(.10,.44,.75), vec3(.02,.16,.36), pulse);
          gl_FragColor = vec4(c, mix(.22, .6 + pulse*.4, uOn)); }`,
      }),
    };
  }, [route]);
  useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);
  useFrame((_, dt) => {
    const u = material.uniforms;
    if (!reduced) u.uT.value = (u.uT.value + Math.min(dt, 0.05) * (0.22 + index * 0.02)) % 1;
    u.uOn.value += ((active ? 1 : 0) - u.uOn.value) * 0.1;
  });
  return (
    <>
      <mesh geometry={geometry} material={material} />
      <mesh position={toVec(route.lat, route.lng, 1.005)} scale={active ? 1.6 : 1}>
        <sphereGeometry args={[0.012, 16, 12]} />
        <meshBasicMaterial color={active ? "#062a5c" : "#1a6fbf"} />
      </mesh>
    </>
  );
}

function Globe({ routes, region, focus, reduced }: GlobeProps) {
  const group = useRef<THREE.Group>(null);
  const shown = useRef<THREE.Group>(null);
  const three = useThree();
  // The routes are built a moment after the globe, in a transition React can split up, so neither freezes scrolling.
  const [withRoutes, setWithRoutes] = useState(false);
  useEffect(() => {
    let cancelled = false;
    nextFrame().then(nextFrame).then(() => !cancelled && startTransition(() => setWithRoutes(true)));
    return () => {
      cancelled = true;
    };
  }, []);

  // Then get the shaders ready a little at a time, and show the finished globe.
  useEffect(() => {
    if (!withRoutes) return;
    let cancelled = false;
    compileGently(three.gl, three.scene, three.camera, () => cancelled).then(() => {
      if (!cancelled && shown.current) shown.current.visible = true;
    });
    return () => {
      cancelled = true;
    };
  }, [withRoutes, three.gl, three.scene, three.camera]);
  const ring = useRef<THREE.Mesh>(null);

  const points = useMemo(() => {
    const data = dots as number[];
    const pos = new Float32Array((data.length / 2) * 3);
    for (let i = 0; i < data.length; i += 2) toVec(data[i], data[i + 1], 1.002).toArray(pos, (i / 2) * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);
  const dotMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uSize: { value: 5 } },
        vertexShader: `uniform float uSize; varying float vF; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.);
          vF = dot(normalize(normalMatrix*normalize(position)), normalize(-mv.xyz)); gl_PointSize = uSize*(.55+.45*max(vF,0.)); gl_Position = projectionMatrix*mv; }`,
        fragmentShader: `varying float vF; void main(){ float d = length(gl_PointCoord-.5); if(d>.5) discard;
          gl_FragColor = vec4(.043,.31,.61, smoothstep(0.,.45,vF)*smoothstep(.5,.38,d)); }`,
      }),
    []
  );
  useEffect(() => () => { points.dispose(); dotMaterial.dispose(); }, [points, dotMaterial]);

  /*
   * Turn so a point between home and the chosen region faces the viewer: halfway for nearby regions,
   * so both show, and closer to the region for far ones (the Americas are on the other side of the world).
   */
  const goal = useMemo(() => {
    const a = toVec(HOME.lat, HOME.lng);
    const b = toVec(focus.lat, focus.lng);
    const angle = a.angleTo(b);
    const share = angle <= Math.PI / 2 ? 0.5 : THREE.MathUtils.lerp(0.5, 0.9, (angle - Math.PI / 2) / (Math.PI / 2));
    const axis = a.clone().cross(b);
    const mid = axis.lengthSq() < 1e-6 ? b : a.applyAxisAngle(axis.normalize(), angle * share);
    return { y: -Math.atan2(mid.x, mid.z), x: Math.asin(mid.y) * 0.75 };
  }, [focus]);

  /*
   * Dragging turns the globe by hand: sideways spins it, up and down tilts it (within limits).
   * Once let go it keeps spinning and slows down, and stays where it was left until another
   * region is chosen, which turns it back to that region.
   */
  const drag = useRef({ down: false, x: 0, y: 0, vx: 0, vy: 0, at: 0, free: false });
  const dom = useThree((s) => s.gl.domElement);
  useEffect(() => {
    const d = drag.current;
    dom.style.cursor = "grab";
    dom.style.touchAction = "pan-y"; // vertical swipes still scroll the page on phones
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      Object.assign(d, { down: true, x: e.clientX, y: e.clientY, vx: 0, vy: 0, free: true });
      dom.setPointerCapture(e.pointerId);
      dom.style.cursor = "grabbing";
    };
    const move = (e: PointerEvent) => {
      if (!d.down) return;
      const scale = 3.2 / Math.max(240, dom.clientWidth); // one globe width of drag ≈ half a turn
      d.vx = (e.clientX - d.x) * scale;
      d.vy = (e.clientY - d.y) * scale;
      d.x = e.clientX;
      d.y = e.clientY;
      d.at = e.timeStamp;
      const g = group.current;
      if (!g) return;
      g.rotation.y += d.vx;
      g.rotation.x = THREE.MathUtils.clamp(g.rotation.x + d.vy, -1, 1);
    };
    const up = (e: PointerEvent) => {
      d.down = false;
      if (e.timeStamp - d.at > 80) d.vx = d.vy = 0; // held still before letting go: no flick
      dom.style.cursor = "grab";
    };
    dom.addEventListener("pointerdown", down);
    dom.addEventListener("pointermove", move);
    dom.addEventListener("pointerup", up);
    dom.addEventListener("pointercancel", up);
    return () => {
      dom.removeEventListener("pointerdown", down);
      dom.removeEventListener("pointermove", move);
      dom.removeEventListener("pointerup", up);
      dom.removeEventListener("pointercancel", up);
    };
  }, [dom]);
  // Choosing a region hands the globe back to the region buttons.
  useEffect(() => { drag.current.free = false; }, [goal]);

  const home = useMemo(() => toVec(HOME.lat, HOME.lng, 1.006), []);
  useFrame(({ clock, gl, size, camera }, dt) => {
    const g = group.current;
    if (!g) return;
    const d = drag.current;
    if (d.free) {
      if (!d.down && !reduced) {
        // Coast after a flick, slowing to a stop.
        const decay = Math.exp(-Math.min(dt, 0.05) * 3.2);
        d.vx *= decay;
        d.vy *= decay;
        g.rotation.y += d.vx;
        g.rotation.x = THREE.MathUtils.clamp(g.rotation.x + d.vy, -1, 1);
      }
    } else {
      const k = reduced ? 1 : 1 - Math.exp(-Math.min(dt, 0.05) * 2.6);
      const delta = THREE.MathUtils.euclideanModulo(goal.y - g.rotation.y + Math.PI, Math.PI * 2) - Math.PI;
      g.rotation.y += delta * k;
      g.rotation.x += (goal.x - g.rotation.x) * k;
    }
    dotMaterial.uniforms.uSize.value = (Math.min(size.width, size.height) / 118) * gl.getPixelRatio();
    camera.position.z = 4.9 * Math.max(1, size.height / size.width);
    if (ring.current && !reduced) {
      const t = (clock.elapsedTime * 0.5) % 1;
      ring.current.scale.setScalar(1 + t * 2.6);
      (ring.current.material as THREE.MeshBasicMaterial).opacity = 1 - t;
    }
  });

  const homeQ = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), home.clone().normalize()), [home]);

  return (
    <group ref={shown} visible={false}>
    <group ref={group}>
      <mesh>
        <sphereGeometry args={[1, 64, 48]} />
        <shaderMaterial
          vertexShader="varying vec3 vN; varying vec3 vP; void main(){ vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.); vP=mv.xyz; gl_Position=projectionMatrix*mv; }"
          fragmentShader="varying vec3 vN; varying vec3 vP; void main(){ float f=dot(normalize(vN),normalize(-vP)); vec3 c=mix(vec3(.70,.88,.97),vec3(.965,.985,1.),smoothstep(0.,.75,f)); gl_FragColor=vec4(c,1.); }"
        />
      </mesh>
      <points geometry={points} material={dotMaterial} />
      {withRoutes && routes.map((r, i) => (
        <Arc key={i} index={i} route={r} active={r.region === region} reduced={reduced} />
      ))}
      <group position={home} quaternion={homeQ}>
        <mesh><sphereGeometry args={[0.024, 20, 16]} /><meshBasicMaterial color="#062a5c" /></mesh>
        <mesh ref={ring}><ringGeometry args={[0.03, 0.036, 40]} /><meshBasicMaterial color="#1a6fbf" transparent side={THREE.DoubleSide} /></mesh>
      </group>
    </group>
    </group>
  );
}

export default function GlobeScene({ active, ...props }: GlobeProps & { active: boolean }) {
  return (
    <SettledCanvas
      dpr={[1, 1.75]}
      frameloop={active ? "always" : "never"}
      camera={{ fov: 30, position: [0, 0, 4.9] }}
      gl={{ antialias: true, alpha: true }}
      aria-hidden
    >
      <Globe {...props} />
    </SettledCanvas>
  );
}
