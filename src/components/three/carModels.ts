import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * The three real cars, in metres, nose towards +x, standing on y = 0. Each file holds one mesh per
 * part and finish, named `part_finish`, plus one wheel per size modelled around its own hub.
 * Makers and licences are listed in public/models/CREDITS.txt.
 */
type Wheel = { part: string; x: number; y: number; z: number };
/** `tilt` leans the plate back, in radians */
type Plate = { x: number; y: number; w: number; tilt?: number };
type Model = {
  url: string;
  half: number;
  width: number;
  wheels: Wheel[];
  plates: Plate[];
  /** right headlamp, just ahead of its lens */
  lamp: [number, number, number];
};

export const MODELS = {
  bmw: {
    url: "/models/bmw-7-series.glb",
    half: 2.696,
    width: 1.96,
    wheels: [
      { part: "wheel", x: 1.726, y: 0.356, z: 0.853 },
      { part: "wheel", x: -1.524, y: 0.356, z: 0.853 },
    ],
    plates: [{ x: 2.652, y: 0.295, w: 0.46 }, { x: -2.659, y: 0.498, w: 0.48, tilt: 0.262 }],
    lamp: [2.5, 0.8, 0.68],
  },
  landCruiser: {
    url: "/models/toyota-land-cruiser-300.glb",
    half: 2.493,
    width: 1.98,
    wheels: [
      { part: "wheel", x: 1.508, y: 0.408, z: 0.829 },
      { part: "wheel", x: -1.308, y: 0.408, z: 0.829 },
    ],
    plates: [{ x: 2.491, y: 0.412, w: 0.48 }, { x: -2.41, y: 0.959, w: 0.48, tilt: 0.072 }],
    lamp: [2.33, 1.03, 0.72],
  },
  mini: {
    url: "/models/mini-cooper-s.glb",
    half: 1.938,
    width: 1.73,
    wheels: [
      { part: "wheel", x: 1.168, y: 0.308, z: 0.739 },
      { part: "wheel", x: -1.32, y: 0.308, z: 0.739 },
    ],
    plates: [{ x: 1.937, y: 0.49, w: 0.46 }, { x: -1.809, y: 0.769, w: 0.46, tilt: 0.166 }],
    lamp: [1.66, 0.74, 0.58],
  },
} satisfies Record<string, Model>;

export type ModelName = keyof typeof MODELS;
/** part name, then finish, for example `parts.body.paint` */
export type CarParts = Record<string, Record<string, THREE.BufferGeometry>>;

const ready = new WeakMap<THREE.Object3D, CarParts>();

/** The files store positions as packed integers. Unpack them so shaders see plain car coordinates. */
function unpack({ geometry, matrix }: THREE.Mesh) {
  const out = new THREE.BufferGeometry();
  out.setIndex(geometry.index);
  for (const name of ["position", "normal", "color"]) {
    const from = geometry.getAttribute(name);
    if (!from) continue;
    const to = new THREE.BufferAttribute(new Float32Array(from.count * 3), 3);
    for (let i = 0; i < from.count; i++) to.setXYZ(i, from.getX(i), from.getY(i), from.getZ(i));
    if (name === "position") to.applyMatrix4(matrix);
    out.setAttribute(name, to);
  }
  return out;
}

/** Front and rear number plates, in car coordinates like everything else. */
const platesOf = ({ plates }: Model) =>
  mergeGeometries(plates.map(({ x, y, w, tilt = 0 }) => new THREE.PlaneGeometry(w, w * 0.22).rotateX(-tilt).rotateY((Math.sign(x) * Math.PI) / 2).translate(x, y, 0)));

export function useCarParts(name: ModelName): CarParts {
  const { scene } = useGLTF(MODELS[name].url, false, true);
  let parts = ready.get(scene);
  if (!parts) {
    parts = {};
    for (const child of scene.children) {
      if (!(child instanceof THREE.Mesh)) continue;
      child.updateMatrix();
      const [part, finish] = child.name.split("_");
      (parts[part] ??= {})[finish] = unpack(child);
    }
    parts.body.plates = platesOf(MODELS[name]);
    ready.set(scene, parts);
  }
  return parts;
}

export const preloadCars = (...names: ModelName[]) => names.forEach((name) => useGLTF.preload(MODELS[name].url, false, true));

/** Soft shadows on the floor: one under the body, one under each tyre. */
export const shadowOf = ({ half, width, wheels }: Model) => [
  { x: 0, z: 0, w: half * 2 - 0.5, d: width - 0.42 },
  ...wheels.flatMap(({ x, z }) => [1, -1].map((s) => ({ x, z: s * z, w: 0.36, d: 0.24 }))),
];
