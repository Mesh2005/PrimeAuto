import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { MODELS } from "./carModels";

/**
 * What the inspection sweep uncovers inside the Lamborghini: cabin, engine and running gear.
 * The downloaded model is a closed shell, so these are built here, merged into one mesh per material.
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

function addSeat(b: Parts, width: number) {
  const half = width / 2;
  const rake: V3 = [0, 0, 0.09];
  b.box("leather", 0.46, 0.12, width - 0.13, { p: [0.02, 0.1, 0], r: rake }, 0.05);
  b.box("cabin", 0.44, 0.1, width - 0.02, { p: [0.01, 0.035, 0], r: rake }, 0.04);
  for (const s of SIDES) b.box("cabin", 0.45, 0.13, 0.075, { p: [0.02, 0.125, s * (half - 0.035)], r: rake }, 0.036);
  b.at({ p: [-0.22, 0.12, 0], r: [0, 0, 0.24] }, () => {
    b.box("cabin", 0.1, 0.56, width - 0.04, { p: [-0.02, 0.26, 0] }, 0.045);
    b.box("leather", 0.1, 0.5, width - 0.15, { p: [0.022, 0.27, 0] }, 0.04);
    for (const y of [0.13, 0.24, 0.35]) b.box("cabin", 0.1, 0.006, width - 0.17, { p: [0.0255, y, 0] }, 0.003); // stitched panels
    for (const s of SIDES) {
      b.box("cabin", 0.15, 0.4, 0.075, { p: [0.035, 0.22, s * (half - 0.035)] }, 0.036);
      b.box("accent", 0.006, 0.36, 0.005, { p: [0.109, 0.22, s * (half - 0.035)] }, 0.002);
      b.rod("chrome", [-0.005, 0.5, s * 0.05], [-0.005, 0.6, s * 0.05], 0.007);
    }
    b.box("leather", 0.09, 0.14, 0.25, { p: [0.005, 0.64, 0] }, 0.04);
  });
}

/** A two-seat cabin. The driver sits on the right, as in Sri Lanka. */
export function buildInterior(): PartSet {
  const b = new Parts();
  b.box("cabin", 1.5, 0.04, 1.5, { p: [0.32, 0.3, 0] });
  for (const s of SIDES) {
    b.at({ p: [0.1, 0.33, s * 0.36] }, () => addSeat(b, 0.5));
  }
  // Dashboard with vents.
  b.box("cabin", 0.46, 0.17, 1.42, { p: [0.86, 0.82, 0], r: [0, 0, -0.06] }, 0.06);
  b.box("leather", 0.05, 0.05, 1.36, { p: [0.645, 0.79, 0] }, 0.02);
  b.box("accent", 0.008, 0.006, 1.34, { p: [0.619, 0.82, 0] }, 0.002);
  b.box("cabin", 0.36, 0.3, 1.36, { p: [0.92, 0.6, 0] }, 0.05);
  for (const z of [-0.6, -0.14, 0.14, 0.6]) {
    b.box("black", 0.02, 0.05, 0.13, { p: [0.63, 0.85, z] }, 0.008);
    for (const y of [0.838, 0.85, 0.862]) b.box("chrome", 0.006, 0.003, 0.12, { p: [0.618, y, z] }, 0.001);
  }
  b.box("cabin", 0.16, 0.06, 0.34, { p: [0.68, 0.955, 0.36] }, 0.028);
  // Centre console, armrest and gear selector.
  b.box("cabin", 1.1, 0.24, 0.2, { p: [0.18, 0.42, 0] }, 0.04);
  b.box("leather", 0.34, 0.06, 0.19, { p: [-0.12, 0.57, 0] }, 0.028);
  b.box("black", 0.36, 0.012, 0.15, { p: [0.32, 0.545, 0] }, 0.005);
  b.rod("chrome", [0.36, 0.54, 0], [0.34, 0.63, 0], 0.008);
  b.add("black", new THREE.SphereGeometry(0.024, 20, 14), { p: [0.338, 0.64, 0], s: [1, 1.25, 1] });
  // Steering wheel and column.
  b.at({ p: [0.5, 0.85, 0.36], r: [0, 0, -0.38] }, () => {
    b.add("cabin", new THREE.TorusGeometry(0.168, 0.015, 14, 56), { r: [0, Math.PI / 2, 0] });
    b.add("black", new THREE.CylinderGeometry(0.05, 0.056, 0.04, 32), { r: [0, 0, Math.PI / 2] });
    for (const a of [0, Math.PI, Math.PI * 1.5]) {
      b.rod("chrome", [0, Math.sin(a) * 0.045, Math.cos(a) * 0.045], [0, Math.sin(a) * 0.16, Math.cos(a) * 0.16], 0.012, 0.009);
    }
    b.rod("black", [0, 0, 0], [0.22, 0, 0], 0.028, 0.04);
  });
  // Rear-view mirror.
  b.box("black", 0.03, 0.055, 0.22, { p: [0.38, 1.09, 0] }, 0.013);
  b.rod("black", [0.39, 1.1, 0], [0.44, 1.135, 0], 0.008);
  const parts = b.done();
  for (const g of Object.values(parts)) g.scale(1, 0.86, 1).translate(0, -0.04, 0); // the roof is only 1.14 m up
  return parts;
}

/** The V12, described around its own origin so it can lift out on its own. It sits behind the seats. */
export function buildEngine(): PartSet {
  const b = new Parts();
  const cylinders = Array.from({ length: 6 }, (_, i) => -0.275 + i * 0.11);
  b.box("cast", 0.74, 0.2, 0.26, { p: [0, -0.1, 0] });
  b.box("steel", 0.66, 0.08, 0.24, { p: [0, -0.22, 0] }, 0.03);
  for (const s of SIDES) {
    // One bank of six, leaning out by 30 degrees.
    b.at({ p: [0, -0.04, s * 0.05], r: [s * 0.52, 0, 0] }, () => {
      b.box("cast", 0.72, 0.24, 0.15, { p: [0, 0.1, 0] });
      for (const x of cylinders) b.box("cast", 0.014, 0.2, 0.175, { p: [x, 0.08, 0] }, 0.004);
      b.box("accent", 0.7, 0.05, 0.14, { p: [0, 0.24, 0] }, 0.02);
      for (const x of cylinders) b.rod("black", [x, 0.255, 0], [x, 0.285, 0], 0.018);
    });
    for (const x of cylinders) {
      b.tube("chrome", [[x, 0.1, s * 0.09], [x, 0.2, s * 0.085], [x, 0.235, s * 0.03]], 0.02, 16); // intake
      b.tube("steel", [[x, 0.05, s * 0.2], [x, 0.04, s * 0.29], [x * 0.9, -0.06, s * 0.33], [x * 0.75 - 0.05, -0.14, s * 0.32]], 0.018, 20); // exhaust
    }
    b.tube("steel", [[0.2, -0.15, s * 0.32], [-0.25, -0.15, s * 0.32], [-0.5, -0.1, s * 0.26], [-0.78, 0, s * 0.14], [-1.2, 0.04, s * 0.13]], 0.036, 50);
  }
  b.rod("cast", [-0.34, 0.25, 0], [0.34, 0.25, 0], 0.05, 0.05, 24);
  // Pulleys and belt on the end nearest the cabin.
  for (const [z, y, r] of [[0.13, 0.08, 0.05], [-0.13, 0.08, 0.05], [0, -0.13, 0.072], [0, 0.03, 0.035]]) {
    b.add("steel", latheZ([[0.008, 0.02], [r * 0.5, 0.012], [r * 0.85, 0.016], [r, 0.02], [r * 0.93, 0], [r, -0.02], [0.008, -0.02]], 36), { p: [0.4, y, z], r: [0, Math.PI / 2, 0] });
  }
  const belt = [[0.18, 0.09], [0.12, 0.13], [0, 0.07], [-0.12, 0.13], [-0.18, 0.09], [-0.075, -0.13], [0, -0.205], [0.075, -0.13]];
  const loop = new THREE.CatmullRomCurve3(belt.map(([z, y]) => new THREE.Vector3(0.4, y, z)), true, "catmullrom", 0.35);
  b.add("black", new THREE.TubeGeometry(loop, 80, 0.008, 8, true));
  return b.done();
}

/** Lathe around z. Points are [radius, offset along the axis]. */
function latheZ(points: [number, number][], segments: number) {
  const g = new THREE.LatheGeometry(points.map(([r, d]) => new THREE.Vector2(r, d)), segments);
  g.rotateX(Math.PI / 2);
  return g;
}

/** Running gear under the floor. Seen once the body turns into a drawing. */
export function buildChassis(): PartSet {
  const b = new Parts();
  const [{ x: front }, { x: rear }] = MODELS.lamborghini.wheels;
  // A radiator behind each front intake, and the battery in the nose.
  for (const s of SIDES) {
    b.at({ p: [1.95, 0.36, s * 0.62], r: [0, s * 0.35, 0] }, () => {
      b.box("cast", 0.05, 0.22, 0.4, {}, 0.012);
      for (let i = 0; i < 10; i++) b.box("steel", 0.056, 0.18, 0.006, { p: [0, 0, -0.17 + i * 0.038] }, 0.002);
    });
  }
  b.box("black", 0.24, 0.15, 0.17, { p: [1.72, 0.36, 0] }, 0.015);
  // Gearbox ahead of the engine, with a shaft to each axle: all four wheels are driven.
  b.add("cast", new THREE.CylinderGeometry(0.15, 0.085, 0.4, 28), { p: [-0.42, 0.36, 0], r: [0, 0, Math.PI / 2] });
  b.rod("steel", [-0.22, 0.3, 0], [front - 0.14, 0.33, 0], 0.028);
  for (const x of [-0.1, 0.5, front - 0.17]) b.rod("cast", [x - 0.03, 0.32, 0], [x + 0.03, 0.32, 0], 0.045, 0.045, 20);
  b.add("cast", new THREE.SphereGeometry(0.11, 28, 18), { p: [front, 0.34, 0], s: [1, 0.9, 1.1] });
  b.add("cast", new THREE.SphereGeometry(0.13, 28, 18), { p: [rear, 0.35, 0], s: [1, 0.9, 1.1] });
  for (const x of [front, rear]) {
    b.rod("steel", [x, 0.35, -0.7], [x, 0.35, 0.7], 0.02);
    b.rod("steel", [x - 0.12, 0.27, -0.6], [x - 0.12, 0.27, 0.6], 0.01); // anti-roll bar
    for (const s of SIDES) {
      b.add("black", new THREE.CylinderGeometry(0.028, 0.052, 0.13, 20), { p: [x, 0.35, s * 0.58], r: [(s * Math.PI) / 2, 0, 0] });
      // Wishbones, hub carrier, spring and damper.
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
  b.rod("steel", [front - 0.2, 0.33, -0.5], [front - 0.2, 0.33, 0.5], 0.022); // steering rack
  // Floor rails and cross members.
  for (const s of SIDES) {
    b.tube("cast", [[2.05, 0.3, s * 0.34], [1.3, 0.28, s * 0.36], [0.8, 0.18, s * 0.56], [-0.6, 0.18, s * 0.56], [-1.1, 0.28, s * 0.42], [-2, 0.4, s * 0.42]], 0.03, 70, 4);
  }
  for (const x of [0.72, 0.06, -0.6]) b.box("cast", 0.07, 0.04, 1.12, { p: [x, 0.18, 0] }, 0.01);
  return b.done();
}
