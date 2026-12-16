import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { halfWidth, latheZ, topAt, WHEELS } from "./carGeometry";

/**
 * Every fixed part of the car, built in car space and merged into one mesh per material.
 * That keeps a detailed car down to a few dozen draw calls.
 */
type V3 = [number, number, number];
type Place = { p?: V3; r?: V3; s?: V3 | number };
export type PartSet = Record<string, THREE.BufferGeometry>;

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

/** Parts fixed to the outside of the shell. They lift off with it. */
export function buildTrim(): PartSet {
  const b = new Parts();
  for (const s of SIDES) {
    // Door mirror: painted cap, black base, glass and indicator.
    b.box("paint", 0.14, 0.115, 0.22, { p: [0.79, 0.985, s * 1.0], r: [0, s * 0.14, 0] }, 0.052);
    b.box("black", 0.1, 0.035, 0.18, { p: [0.79, 0.925, s * 0.96], r: [s * -0.12, 0, 0] }, 0.016);
    b.rod("black", [0.82, 0.9, s * 0.8], [0.8, 0.93, s * 0.94], 0.026, 0.02);
    b.box("chrome", 0.008, 0.085, 0.18, { p: [0.718, 0.987, s * 1.01], r: [0, s * 0.14, 0] }, 0.003);
    b.box("amber", 0.012, 0.01, 0.12, { p: [0.858, 0.985, s * 1.02], r: [0, s * 0.3, 0] }, 0.004);
    // Sill blade and rear exhaust tips.
    b.box("black", 1.84, 0.03, 0.09, { p: [0.03, 0.2, s * 0.85] }, 0.012);
    b.add("chrome", latheZ([[0.034, -0.08], [0.034, 0.07], [0.041, 0.076], [0.046, 0.07], [0.046, -0.08]], 32), { p: [-2.07, 0.345, s * 0.46], r: [0, -Math.PI / 2, 0], s: [1.5, 1, 1] });
    b.add("black", new THREE.CircleGeometry(0.036, 24), { p: [-2.1, 0.345, s * 0.46], r: [0, -Math.PI / 2, 0], s: [1.5, 1, 1] });
    // A thin bright edge on each flush door handle.
    for (const [x, y, w] of [[-0.1, 0.775, 0.17], [-0.82, 0.79, 0.15]]) {
      b.box("chrome", w, 0.012, 0.012, { p: [x, y + 0.012, s * halfWidth(x) * 0.997] }, 0.004);
    }
  }
  // Front splitter follows the outline of the nose.
  const outline = Array.from({ length: 26 }, (_, i) => 1.88 + (i / 25) * 0.415);
  const shape = new THREE.Shape();
  outline.forEach((x, i) => {
    if (i) shape.lineTo(x + 0.03, halfWidth(x) * 0.96);
    else shape.moveTo(x + 0.03, halfWidth(x) * 0.96);
  });
  outline.slice().reverse().forEach((x) => shape.lineTo(x + 0.03, -halfWidth(x) * 0.96));
  shape.closePath();
  b.add("black", new THREE.ExtrudeGeometry(shape, { depth: 0.016, bevelEnabled: false }), { p: [0, 0.215, 0], r: [Math.PI / 2, 0, 0] });
  // Rear diffuser fins.
  for (const z of [-0.3, -0.15, 0, 0.15, 0.3]) b.box("black", 0.24, 0.11, 0.012, { p: [-2.05, 0.3, z], r: [0, 0, -0.35] }, 0.004);
  // Boot lip, shark-fin aerial and windscreen wipers sit on the sampled surface.
  const on = (x: number, z: number, lift: number): V3 => [x, topAt(x, z) + lift, z];
  const lip = Array.from({ length: 15 }, (_, i) => {
    const z = (i / 14 - 0.5) * 1.3;
    return on(-2.13 + z * z * 0.18, z, 0.006);
  });
  b.tube("paint", lip, 0.016, 40, 8);
  const fin = new THREE.Shape();
  fin.moveTo(-0.085, 0);
  fin.quadraticCurveTo(-0.05, 0.02, -0.045, 0.062);
  fin.quadraticCurveTo(0.02, 0.045, 0.085, 0);
  fin.closePath();
  b.add("paint", new THREE.ExtrudeGeometry(fin, { depth: 0.008, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.009, bevelSegments: 3 }), { p: [-0.68, topAt(-0.68, 0) - 0.004, -0.004] });
  for (const [z0, z1] of [[0.02, 0.6], [-0.62, -0.06]]) {
    const blade = Array.from({ length: 9 }, (_, i) => on(1.0 + Math.sin((i / 8) * Math.PI) * 0.03, z0 + ((z1 - z0) * i) / 8, 0.014));
    b.tube("black", blade, 0.006, 24, 6);
    b.tube("black", [on(1.1, z1, 0.012), on(1.06, z1 - (z1 - z0) * 0.25, 0.026), blade[4]], 0.008, 20, 6);
  }
  // Nose badge.
  b.add("chrome", new THREE.TorusGeometry(0.036, 0.005, 10, 36), { p: [2.293, 0.6, 0], r: [0, Math.PI / 2, 0], s: [1.35, 1, 1] });
  b.add("badge", new THREE.CircleGeometry(0.034, 32), { p: [2.294, 0.6, 0], r: [0, Math.PI / 2, 0], s: [1.35, 1, 1] });
  return b.done();
}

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

/** The cabin. The driver sits on the right, as in Sri Lanka. */
export function buildInterior(): PartSet {
  const b = new Parts();
  b.box("cabin", 2.25, 0.04, 1.5, { p: [-0.12, 0.3, 0] });
  for (const s of SIDES) {
    b.at({ p: [0.1, 0.4, s * 0.36] }, () => addSeat(b, 0.5));
    b.at({ p: [-0.78, 0.42, s * 0.33] }, () => addSeat(b, 0.62));
  }
  b.box("cabin", 0.62, 0.04, 1.2, { p: [-1.5, 0.9, 0] });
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
  b.box("black", 0.03, 0.055, 0.22, { p: [0.36, 1.18, 0] }, 0.013);
  b.rod("black", [0.37, 1.19, 0], [0.42, 1.235, 0], 0.008);
  return b.done();
}

/** Engine, described around its own origin so it can lift out on its own. */
export function buildEngine(): PartSet {
  const b = new Parts();
  b.box("cast", 0.5, 0.22, 0.34);
  for (let i = 0; i < 7; i++) b.box("cast", 0.012, 0.18, 0.365, { p: [-0.21 + i * 0.07, -0.01, 0] }, 0.004);
  b.box("steel", 0.44, 0.09, 0.28, { p: [0, -0.15, 0] }, 0.03);
  b.box("cast", 0.48, 0.06, 0.26, { p: [0, 0.135, 0] });
  b.box("accent", 0.46, 0.035, 0.2, { p: [0, 0.18, 0] }, 0.015);
  for (const z of [-0.06, 0, 0.06]) b.box("steel", 0.42, 0.01, 0.012, { p: [0, 0.2, z] }, 0.004);
  for (const x of [-0.165, -0.055, 0.055, 0.165]) {
    b.rod("black", [x, 0.19, 0.03], [x, 0.225, 0.03], 0.02);
    b.tube("steel", [[x, 0.08, 0.16], [x, 0.11, 0.24], [x * 0.95, 0.04, 0.29], [x * 0.9, -0.03, 0.3]], 0.02, 20);
    b.tube("cast", [[x, 0.08, -0.16], [x, 0.14, -0.22], [x, 0.16, -0.28]], 0.022, 16);
    for (const z of [-0.12, 0.12]) b.add("steel", new THREE.CylinderGeometry(0.009, 0.009, 0.014, 6), { p: [x + 0.04, 0.17, z] });
  }
  b.rod("cast", [-0.24, 0.17, -0.3], [0.24, 0.17, -0.3], 0.045, 0.045, 24);
  b.rod("steel", [-0.2, -0.03, 0.3], [0.2, -0.03, 0.3], 0.03);
  // Turbo.
  b.add("steel", new THREE.TorusGeometry(0.05, 0.028, 14, 32), { p: [-0.12, -0.08, 0.36] });
  b.rod("cast", [-0.12, -0.08, 0.33], [-0.12, -0.08, 0.44], 0.034, 0.042, 24);
  // Pulleys and belt on the front of the block.
  for (const [z, y, r] of [[0.1, 0.06, 0.055], [-0.1, 0.05, 0.05], [-0.01, -0.12, 0.072], [0.12, -0.08, 0.035]]) {
    b.add("steel", latheZ([[0.008, 0.02], [r * 0.5, 0.012], [r * 0.85, 0.016], [r, 0.02], [r * 0.93, 0], [r, -0.02], [0.008, -0.02]], 36), { p: [0.28, y, z], r: [0, Math.PI / 2, 0] });
  }
  const belt = [[0.16, 0.07], [0.1, 0.118], [-0.1, 0.103], [-0.152, 0.05], [-0.085, -0.13], [-0.01, -0.195], [0.07, -0.14], [0.155, -0.08]];
  const loop = new THREE.CatmullRomCurve3(belt.map(([z, y]) => new THREE.Vector3(0.28, y, z)), true, "catmullrom", 0.35);
  b.add("black", new THREE.TubeGeometry(loop, 80, 0.008, 8, true));
  b.rod("accent", [0.12, -0.08, -0.17], [0.12, -0.08, -0.27], 0.034, 0.034, 20);
  return b.done();
}

/** Running gear under the floor. Seen once the body turns into a drawing. */
export function buildChassis(): PartSet {
  const b = new Parts();
  const { front, rear } = WHEELS;
  // Radiator with fins, fan and hoses, then the battery.
  b.box("cast", 0.05, 0.34, 0.92, { p: [2.0, 0.49, 0] }, 0.012);
  for (let i = 0; i < 22; i++) b.box("steel", 0.056, 0.29, 0.006, { p: [2.0, 0.49, -0.4 + i * 0.038] }, 0.002);
  b.add("black", new THREE.TorusGeometry(0.14, 0.012, 10, 40), { p: [1.95, 0.49, 0], r: [0, Math.PI / 2, 0] });
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    b.box("black", 0.008, 0.11, 0.04, { p: [1.95, 0.49 + Math.cos(a) * 0.075, Math.sin(a) * 0.075], r: [a, 0.4, 0] }, 0.003);
  }
  b.tube("black", [[1.97, 0.62, 0.34], [1.85, 0.64, 0.3], [1.72, 0.6, 0.24], [1.6, 0.56, 0.18]], 0.022);
  b.tube("black", [[1.97, 0.36, -0.34], [1.84, 0.34, -0.3], [1.7, 0.4, -0.22], [1.6, 0.44, -0.16]], 0.022);
  b.box("black", 0.24, 0.17, 0.17, { p: [1.02, 0.6, -0.5] }, 0.015);
  for (const x of [0.95, 1.09]) b.rod("accent", [x, 0.68, -0.5], [x, 0.71, -0.5], 0.013);
  // Gearbox, prop shaft and differential.
  b.add("cast", new THREE.CylinderGeometry(0.085, 0.16, 0.5, 28), { p: [0.82, 0.39, 0], r: [0, 0, Math.PI / 2] });
  for (let i = 0; i < 5; i++) b.add("cast", new THREE.TorusGeometry(0.155 - i * 0.015, 0.008, 8, 32), { p: [1.02 - i * 0.1, 0.39, 0], r: [0, Math.PI / 2, 0] });
  b.rod("steel", [0.56, 0.36, 0], [rear + 0.14, 0.35, 0], 0.03);
  for (const x of [0.52, -0.4, rear + 0.17]) b.rod("cast", [x - 0.03, 0.357, 0], [x + 0.03, 0.357, 0], 0.048, 0.048, 20);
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
  // Floor rails, cross members, tank and exhaust.
  for (const s of SIDES) {
    b.tube("cast", [[1.95, 0.4, s * 0.36], [1.3, 0.33, s * 0.38], [0.8, 0.24, s * 0.5], [-0.7, 0.24, s * 0.5], [-1.2, 0.36, s * 0.42], [-2, 0.42, s * 0.42]], 0.03, 70, 4);
    b.tube("steel", [[-1.78, 0.34, s * 0.4], [-1.9, 0.345, s * 0.46], [-2.08, 0.345, s * 0.46]], 0.028, 16);
  }
  for (const x of [0.72, 0, -0.7]) b.box("cast", 0.07, 0.04, 1.02, { p: [x, 0.24, 0] }, 0.01);
  b.box("black", 0.34, 0.14, 0.8, { p: [-0.98, 0.31, -0.02] }, 0.05);
  b.tube("steel", [[1.2, 0.36, 0.3], [0.8, 0.24, 0.2], [-0.5, 0.23, 0.16], [-1.15, 0.28, 0.28], [-1.5, 0.33, 0.3]], 0.03, 70);
  b.rod("steel", [0.5, 0.235, 0.185], [0.18, 0.235, 0.175], 0.062, 0.062, 24);
  b.add("steel", new THREE.CylinderGeometry(0.085, 0.085, 0.9, 28), { p: [-1.78, 0.34, 0], r: [Math.PI / 2, 0, 0], s: [1.4, 1, 1] });
  return b.done();
}

/** Splits an extrusion into its flat faces and its sides, so they can take different finishes. */
function splitExtrude(g: THREE.ExtrudeGeometry) {
  return g.groups.map(({ start, count }) => {
    const out = new THREE.BufferGeometry();
    for (const name of ["position", "normal"]) {
      const values = Array.from(g.getAttribute(name).array).slice(start * 3, (start + count) * 3);
      out.setAttribute(name, new THREE.Float32BufferAttribute(values, 3));
    }
    return out;
  });
}

/** One wheel, centred on its axle with the outer face towards +z. */
export function buildWheel(): PartSet {
  const b = new Parts();
  // Tyre with four tread grooves and stepped sidewalls.
  const tread: [number, number][] = [];
  for (const z of [-0.06, -0.02, 0.02, 0.06]) tread.push([0.351, z - 0.006], [0.343, z - 0.005], [0.343, z + 0.005], [0.351, z + 0.006]);
  b.add(
    "rubber",
    latheZ(
      [
        [0.255, -0.1], [0.268, -0.116], [0.3, -0.122], [0.335, -0.113], [0.348, -0.094], ...tread,
        [0.348, 0.094], [0.341, 0.107], [0.335, 0.113], [0.331, 0.112], [0.328, 0.1155], [0.3, 0.122], [0.277, 0.119], [0.274, 0.1155], [0.268, 0.116], [0.255, 0.1],
      ],
      96
    )
  );
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    for (const z of [-0.08, 0.08]) b.add("black", new THREE.BoxGeometry(0.004, 0.003, 0.028), { p: [Math.cos(a) * 0.3495, Math.sin(a) * 0.3495, z], r: [0, 0, a + Math.PI / 2] });
  }
  // Rim: dark barrel with a bright lip.
  b.add("barrel", latheZ([[0.252, -0.108], [0.24, -0.1], [0.226, -0.06], [0.222, 0.02], [0.236, 0.07], [0.246, 0.1]], 80));
  b.add("alloy", latheZ([[0.243, 0.094], [0.25, 0.109], [0.258, 0.115], [0.266, 0.113], [0.268, 0.104]], 96));
  // Five twin spokes: machined faces, dark sides, curving in towards the hub.
  const outline = new THREE.Shape();
  outline.moveTo(-0.017, 0.035);
  outline.lineTo(0.015, 0.035);
  outline.quadraticCurveTo(0.009, 0.15, 0.019, 0.249);
  outline.lineTo(-0.013, 0.249);
  outline.quadraticCurveTo(-0.013, 0.15, -0.017, 0.035);
  const spoke = new THREE.ExtrudeGeometry(outline, { depth: 0.03, curveSegments: 14, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.004, bevelSegments: 2 });
  const pos = spoke.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const r = Math.min(1, Math.max(0, pos.getY(i) / 0.25));
    pos.setZ(i, pos.getZ(i) - 0.034 * (1 - r) ** 1.6);
  }
  spoke.computeVertexNormals();
  const [faces, edges] = splitExtrude(spoke);
  for (let i = 0; i < 5; i++) {
    for (const s of SIDES) {
      const r: V3 = [0, 0, (i * Math.PI * 2) / 5 + s * 0.15];
      b.add("alloy", faces.clone(), { p: [0, 0, 0.068], r });
      b.add("barrel", edges.clone(), { p: [0, 0, 0.068], r });
    }
  }
  [spoke, faces, edges].forEach((g) => g.dispose());
  // Hub, centre cap, wheel nuts and valve.
  b.add("alloy", latheZ([[0.034, 0.066], [0.036, 0.072], [0.06, 0.066], [0.072, 0.05], [0.074, 0.02]], 48));
  b.add("badge", new THREE.CircleGeometry(0.034, 32), { p: [0, 0, 0.0685] });
  b.add("chrome", new THREE.TorusGeometry(0.034, 0.003, 8, 32), { p: [0, 0, 0.069] });
  for (let i = 0; i < 5; i++) {
    const a = ((i + 0.5) / 5) * Math.PI * 2;
    b.add("chrome", new THREE.CylinderGeometry(0.0075, 0.0075, 0.02, 6), { p: [Math.cos(a) * 0.053, Math.sin(a) * 0.053, 0.068], r: [Math.PI / 2, 0, 0] });
  }
  b.rod("black", [0.228, 0, 0.06], [0.212, 0, 0.085], 0.004);
  return b.done();
}

/** Drilled, ventilated disc. Turns with the wheel. */
export function buildDisc(): PartSet {
  const b = new Parts();
  const face = new THREE.Shape();
  face.absarc(0, 0, 0.198, 0, Math.PI * 2);
  const hole = (x: number, y: number, r: number) => {
    const path = new THREE.Path();
    path.absarc(x, y, r, 0, Math.PI * 2, true);
    face.holes.push(path);
  };
  hole(0, 0, 0.1);
  for (let i = 0; i < 12; i++) {
    for (let k = 0; k < 3; k++) {
      const a = (i / 12) * Math.PI * 2 + k * 0.13;
      const r = 0.122 + k * 0.027;
      hole(Math.cos(a) * r, Math.sin(a) * r, 0.0055);
    }
  }
  for (const z of [-0.015, 0.007]) b.add("steel", new THREE.ExtrudeGeometry(face, { depth: 0.008, bevelEnabled: false, curveSegments: 28 }), { p: [0, 0, z] });
  b.add("barrel", latheZ([[0.188, -0.008], [0.188, 0.008]], 48));
  b.add("cast", latheZ([[0.103, 0], [0.1, 0.03], [0.02, 0.034]], 40));
  return b.done();
}

/** Brake caliper: an arc clasping the disc. Stays still while the wheel turns. */
export function buildCaliper(): PartSet {
  const b = new Parts();
  const arc = new THREE.Shape();
  arc.absarc(0, 0, 0.214, -0.42, 0.42, false);
  arc.absarc(0, 0, 0.132, 0.36, -0.36, true);
  arc.closePath();
  b.add("accent", new THREE.ExtrudeGeometry(arc, { depth: 0.052, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.006, bevelSegments: 3, curveSegments: 20 }), { p: [0, 0, -0.026] });
  for (const a of [-0.22, 0, 0.22]) {
    b.add("chrome", new THREE.CylinderGeometry(0.011, 0.011, 0.008, 20), { p: [Math.cos(a) * 0.174, Math.sin(a) * 0.174, 0.034], r: [Math.PI / 2, 0, 0] });
  }
  return b.done();
}
