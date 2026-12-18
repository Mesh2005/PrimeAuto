import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { MODELS } from "./carModels";

/**
 * What the inspection sweep uncovers inside the BMW: engine and running gear.
 * The downloaded model has a cabin but nothing mechanical, so these are built here, merged into one mesh per material.
 */
type V3 = [number, number, number];
type Place = { p?: V3; r?: V3; s?: V3 | number };
type PartSet = Record<string, THREE.BufferGeometry>;

class Parts {
  private lists: Record<string, THREE.BufferGeometry[]> = {};
  /** Applied to everything added, so a seat or wheel can be described around its own origin. */
  private origin = new THREE.Matrix4();

  at({ p = [0, 0, 0], r = [0, 0, 0] }: Place, build: () => void) {
    const before = this.origin;
    this.origin = before.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...r)).setPosition(...p));
    build();
    this.origin = before;
  }
  add(material: string, source: THREE.BufferGeometry, { p = [0, 0, 0], r = [0, 0, 0], s = 1 }: Place = {}) {
    const g = source.index ? source.toNonIndexed() : source;
    for (const name of Object.keys(g.attributes)) if (name !== "position" && name !== "normal") g.deleteAttribute(name);
    const scale = typeof s === "number" ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s);
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), scale));
    g.applyMatrix4(this.origin);
    (this.lists[material] ??= []).push(g);
  }
  box(m: string, w: number, h: number, d: number, place?: Place, radius = 0.02) {
    const r = Math.min(radius, w / 2.01, h / 2.01, d / 2.01);
    this.add(m, new RoundedBoxGeometry(w, h, d, 2, r), place);
  }
  /** A round bar between two points. */
  rod(m: string, a: V3, b: V3, r: number, r2 = r, sides = 14) {
    const from = new THREE.Vector3(...a);
    const dir = new THREE.Vector3(...b).sub(from);
    const g = new THREE.CylinderGeometry(r2, r, dir.length(), sides);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()));
    const mid = from.addScaledVector(dir, 0.5);
    this.add(m, g, { p: [mid.x, mid.y, mid.z] });
  }
  tube(m: string, points: V3[], r: number, segments = 40, sides = 10) {
    const path = new THREE.CatmullRomCurve3(points.map((v) => new THREE.Vector3(...v)));
    this.add(m, new THREE.TubeGeometry(path, segments, r, sides));
  }
  done(): PartSet {
    return Object.fromEntries(
      Object.entries(this.lists).map(([name, list]) => {
        const merged = mergeGeometries(list);
        list.forEach((g) => g.dispose());
        return [name, merged];
      })
    );
  }
}

const SIDES = [1, -1];

/** The V8, described around its own origin so it can lift out on its own. It sits under the bonnet. */
export function buildEngine(): PartSet {
  const b = new Parts();
  const cylinders = Array.from({ length: 4 }, (_, i) => -0.165 + i * 0.11);
  b.box("cast", 0.52, 0.2, 0.26, { p: [0, -0.1, 0] });
  b.box("steel", 0.46, 0.08, 0.24, { p: [0, -0.22, 0] }, 0.03);
  for (const s of SIDES) {
    // One bank of four, leaning out from the middle.
    b.at({ p: [0, -0.04, s * 0.05], r: [s * 0.62, 0, 0] }, () => {
      b.box("cast", 0.5, 0.24, 0.15, { p: [0, 0.1, 0] });
      for (const x of cylinders) b.box("cast", 0.014, 0.2, 0.175, { p: [x, 0.08, 0] }, 0.004);
      b.box("accent", 0.48, 0.05, 0.14, { p: [0, 0.24, 0] }, 0.02);
      for (const x of cylinders) b.rod("black", [x, 0.255, 0], [x, 0.285, 0], 0.018);
    });
    for (const x of cylinders) {
      b.tube("chrome", [[x, 0.1, s * 0.09], [x, 0.2, s * 0.085], [x, 0.235, s * 0.03]], 0.02, 16); // intake
      b.tube("steel", [[x, 0.05, s * 0.23], [x, 0.04, s * 0.31], [x * 0.9, -0.06, s * 0.33], [x * 0.7 - 0.06, -0.14, s * 0.3]], 0.018, 20); // exhaust
    }
    b.tube("steel", [[0.12, -0.15, s * 0.3], [-0.16, -0.15, s * 0.3], [-0.34, -0.18, s * 0.26]], 0.034, 24);
  }
  b.rod("cast", [-0.23, 0.25, 0], [0.23, 0.25, 0], 0.05, 0.05, 24);
  // Pulleys and belt on the end facing the radiator.
  const face = 0.29;
  for (const [z, y, r] of [[0.13, 0.08, 0.05], [-0.13, 0.08, 0.05], [0, -0.13, 0.072], [0, 0.03, 0.035]]) {
    b.add("steel", latheZ([[0.008, 0.02], [r * 0.5, 0.012], [r * 0.85, 0.016], [r, 0.02], [r * 0.93, 0], [r, -0.02], [0.008, -0.02]], 36), { p: [face, y, z], r: [0, Math.PI / 2, 0] });
  }
  const belt = [[0.18, 0.09], [0.12, 0.13], [0, 0.07], [-0.12, 0.13], [-0.18, 0.09], [-0.075, -0.13], [0, -0.205], [0.075, -0.13]];
  const loop = new THREE.CatmullRomCurve3(belt.map(([z, y]) => new THREE.Vector3(face, y, z)), true, "catmullrom", 0.35);
  b.add("black", new THREE.TubeGeometry(loop, 80, 0.008, 8, true));
  return b.done();
}

/** Lathe around z. Points are [radius, offset along the axis]. */
function latheZ(points: [number, number][], segments: number) {
  const g = new THREE.LatheGeometry(points.map(([r, d]) => new THREE.Vector2(r, d)), segments);
  g.rotateX(Math.PI / 2);
  return g;
}

/**
 * The running gear, one part set per system, so a page can light up just one of them.
 * `wheels` is only an outline for that: the wheels themselves come with the car files.
 */
export const SYSTEMS = ["radiator", "battery", "transmission", "exhaust", "axles", "suspension", "steering", "brakes", "fuelTank", "frame", "wheels"] as const;
export type SystemName = (typeof SYSTEMS)[number];

export function buildSystems(): Record<SystemName, PartSet> {
  const [{ x: front }, { x: rear }, { y: wheelY, z: wheelZ }] = [...MODELS.bmw.wheels, MODELS.bmw.wheels[0]];
  const system = (build: (b: Parts) => void) => {
    const b = new Parts();
    build(b);
    return b.done();
  };
  return {
    // Behind the grille.
    radiator: system((b) => {
      b.box("cast", 0.05, 0.34, 1.02, { p: [2.4, 0.5, 0] }, 0.012);
      for (let i = 0; i < 26; i++) b.box("steel", 0.056, 0.3, 0.006, { p: [2.4, 0.5, -0.48 + i * 0.0384] }, 0.002);
    }),
    // In the boot.
    battery: system((b) => {
      b.box("black", 0.24, 0.19, 0.3, { p: [-2.1, 0.45, 0.36] }, 0.015);
      for (const z of [0.28, 0.44]) b.rod("chrome", [-2.1, 0.545, z], [-2.1, 0.57, z], 0.018);
    }),
    // Gearbox behind the engine, with a shaft to each axle: all four wheels are driven.
    transmission: system((b) => {
      b.add("cast", new THREE.CylinderGeometry(0.15, 0.085, 0.56, 28), { p: [0.88, 0.34, 0], r: [0, 0, -Math.PI / 2] });
      b.rod("steel", [0.6, 0.3, 0], [rear + 0.1, 0.33, 0], 0.028);
      for (const x of [0.4, -0.45, rear + 0.17]) b.rod("cast", [x - 0.03, 0.31, 0], [x + 0.03, 0.31, 0], 0.045, 0.045, 20);
      b.rod("steel", [0.75, 0.24, 0.16], [front, 0.28, 0.16], 0.02);
    }),
    // Two pipes, each ending in a silencer behind the rear axle.
    exhaust: system((b) => {
      for (const s of SIDES) {
        b.tube("steel", [[1.12, 0.3, s * 0.26], [0.8, 0.22, s * 0.22], [-0.6, 0.2, s * 0.2], [-1.2, 0.24, s * 0.3], [-1.95, 0.3, s * 0.44]], 0.032, 70);
        b.add("steel", new THREE.CapsuleGeometry(0.09, 0.26, 6, 20), { p: [-2.1, 0.3, s * 0.5], r: [Math.PI / 2, 0, 0], s: [1.2, 1, 0.8] });
      }
    }),
    // A differential and a shaft out to the wheels at each end.
    axles: system((b) => {
      b.add("cast", new THREE.SphereGeometry(0.11, 28, 18), { p: [front, 0.34, 0], s: [1, 0.9, 1.1] });
      b.add("cast", new THREE.SphereGeometry(0.13, 28, 18), { p: [rear, 0.35, 0], s: [1, 0.9, 1.1] });
      for (const x of [front, rear]) b.rod("steel", [x, 0.35, -0.7], [x, 0.35, 0.7], 0.02);
    }),
    // Wishbones, hub carrier, spring, damper and anti-roll bar at each corner.
    suspension: system((b) => {
      for (const x of [front, rear]) {
        b.rod("steel", [x - 0.12, 0.27, -0.6], [x - 0.12, 0.27, 0.6], 0.01);
        for (const s of SIDES) {
          b.add("black", new THREE.CylinderGeometry(0.028, 0.052, 0.13, 20), { p: [x, 0.35, s * 0.58], r: [(s * Math.PI) / 2, 0, 0] });
          for (const dx of [-0.17, 0.17]) {
            b.rod("steel", [x + dx, 0.24, s * 0.32], [x, 0.23, s * 0.68], 0.015);
            b.rod("steel", [x + dx * 0.7, 0.5, s * 0.42], [x, 0.49, s * 0.67], 0.012);
          }
          b.box("cast", 0.07, 0.32, 0.05, { p: [x, 0.36, s * 0.69] });
          b.at({ p: [x, 0.4, s * 0.56], r: [-s * 0.16, 0, 0] }, () => {
            const coil = Array.from({ length: 90 }, (_, i): V3 => {
              const a = (i / 89) * Math.PI * 14;
              return [Math.cos(a) * 0.052, 0.04 + (i / 89) * 0.27, Math.sin(a) * 0.052];
            });
            b.tube("accent", coil, 0.009, 150, 7);
            b.rod("steel", [0, -0.12, 0], [0, 0.1, 0], 0.027, 0.027, 18);
            b.rod("chrome", [0, 0.1, 0], [0, 0.36, 0], 0.012);
            for (const y of [0.035, 0.325]) b.rod("cast", [0, y - 0.006, 0], [0, y + 0.006, 0], 0.064, 0.064, 24);
          });
        }
      }
    }),
    // The rack, and a track rod out to each front wheel.
    steering: system((b) => {
      b.rod("steel", [front + 0.2, 0.3, -0.5], [front + 0.2, 0.3, 0.5], 0.022);
      for (const s of SIDES) b.rod("chrome", [front + 0.2, 0.3, s * 0.5], [front + 0.12, 0.31, s * 0.68], 0.012);
      b.tube("steel", [[front + 0.2, 0.3, -0.25], [front - 0.1, 0.55, -0.32], [front - 0.55, 0.85, -0.38]], 0.016, 30); // column up to the wheel
    }),
    // A disc and calliper inside each wheel.
    brakes: system((b) => {
      for (const x of [front, rear]) {
        for (const s of SIDES) {
          b.add("steel", new THREE.CylinderGeometry(0.17, 0.17, 0.026, 40), { p: [x, wheelY, s * (wheelZ - 0.12)], r: [Math.PI / 2, 0, 0] });
          b.box("accent", 0.11, 0.13, 0.07, { p: [x - 0.12, wheelY + 0.1, s * (wheelZ - 0.12)] }, 0.02);
        }
      }
    }),
    // Under the rear seats, with its filler pipe up to the flap.
    fuelTank: system((b) => {
      b.box("steel", 0.55, 0.17, 0.78, { p: [-0.95, 0.46, 0] }, 0.05);
      b.tube("steel", [[-1.05, 0.5, 0.36], [-1.35, 0.62, 0.6], [-1.8, 0.86, 0.86]], 0.022, 30);
    }),
    // Floor rails and cross members.
    frame: system((b) => {
      for (const s of SIDES) {
        b.tube("cast", [[2.4, 0.36, s * 0.4], [1.7, 0.3, s * 0.4], [1, 0.2, s * 0.6], [-0.7, 0.2, s * 0.6], [-1.2, 0.3, s * 0.42], [-2.35, 0.4, s * 0.46]], 0.03, 70, 4);
      }
      for (const x of [0.9, 0.1, -0.7]) b.box("cast", 0.07, 0.04, 1.12, { p: [x, 0.18, 0] }, 0.01);
    }),
    // The outline of each tyre.
    wheels: system((b) => {
      for (const x of [front, rear]) for (const s of SIDES) b.add("black", new THREE.TorusGeometry(wheelY * 0.86, 0.06, 12, 48), { p: [x, wheelY, s * wheelZ] });
    }),
  };
}

/** Running gear under the floor, merged into one mesh per material. Seen once the body turns into a drawing. */
export function buildChassis(): PartSet {
  const systems = buildSystems();
  const byMaterial: Record<string, THREE.BufferGeometry[]> = {};
  for (const name of SYSTEMS) {
    if (name === "wheels") continue; // the car files draw the wheels
    for (const [material, g] of Object.entries(systems[name])) (byMaterial[material] ??= []).push(g);
  }
  const merged = Object.fromEntries(Object.entries(byMaterial).map(([material, list]) => [material, mergeGeometries(list)]));
  Object.values(systems).forEach((set) => Object.values(set).forEach((g) => g.dispose()));
  return merged;
}
