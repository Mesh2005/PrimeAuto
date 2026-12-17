import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

/**
 * The three real cars, in metres, nose towards +x, standing on y = 0. Each file holds one mesh per
 * part and finish, named `part_finish`, plus one wheel per size modelled around its own hub.
 * Makers and licences are listed in MODEL_CREDITS.
 */
type Wheel = { part: string; x: number; y: number; z: number };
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
  lamborghini: {
    url: "/models/lamborghini-aventador-svj.glb",
    half: 2.471,
    width: 2.03,
    wheels: [
      { part: "wheelF", x: 1.253, y: 0.331, z: 0.853 },
      { part: "wheelR", x: -1.478, y: 0.365, z: 0.852 },
    ],
    plates: [],
    lamp: [2.12, 0.56, 0.67],
  },
  landCruiser: {
    url: "/models/toyota-land-cruiser.glb",
    half: 2.475,
    width: 1.98,
    wheels: [
      { part: "wheel", x: 1.534, y: 0.406, z: 0.809 },
      { part: "wheel", x: -1.305, y: 0.406, z: 0.809 },
    ],
    plates: [{ x: 2.464, y: 0.685, w: 0.48 }, { x: -2.366, y: 0.925, w: 0.48, tilt: 0.08 }],
    lamp: [2.4, 0.99, 0.66],
  },
  swift: {
    url: "/models/suzuki-swift.glb",
    half: 1.923,
    width: 1.74,
    wheels: [
      { part: "wheel", x: 1.124, y: 0.328, z: 0.748 },
      { part: "wheel", x: -1.333, y: 0.328, z: 0.748 },
    ],
    plates: [{ x: 1.924, y: 0.495, w: 0.42 }, { x: -1.896, y: 0.488, w: 0.42, tilt: 0.17 }],
    lamp: [1.84, 0.78, 0.65],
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
