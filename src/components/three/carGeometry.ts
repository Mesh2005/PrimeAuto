import * as THREE from "three";

/** Car axes: x runs nose(+) to tail(-), y is up, z is across. Units are metres. */
export const HALF = 2.3;
export const WHEELS = { front: 1.42, rear: -1.36, y: 0.35, r: 0.35, z: 0.8 };

type Keys = [number, number][];

/** Smooth (Catmull-Rom style) interpolation through key points sorted by x. */
function curve(keys: Keys) {
  return (x: number) => {
    const n = keys.length;
    if (x <= keys[0][0]) return keys[0][1];
    if (x >= keys[n - 1][0]) return keys[n - 1][1];
    let i = 0;
    while (x > keys[i + 1][0]) i++;
    const [x1, y1] = keys[i];
    const [x2, y2] = keys[i + 1];
    const [x0, y0] = keys[Math.max(0, i - 1)];
    const [x3, y3] = keys[Math.min(n - 1, i + 2)];
    const h = x2 - x1;
    const m1 = ((y2 - y0) / (x2 - x0 || 1)) * h;
    const m2 = ((y3 - y1) / (x3 - x1 || 1)) * h;
    const t = (x - x1) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * y1 + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * y2 + (t3 - t2) * m2;
  };
}

// Side profile of the car, from tail to nose.
const top = curve([
  [-2.3, 0.9], [-2.16, 0.98], [-1.95, 1.01], [-1.6, 1.085], [-1.1, 1.235], [-0.6, 1.335], [-0.15, 1.365],
  [0.2, 1.33], [0.6, 1.18], [0.95, 1.005], [1.2, 0.94], [1.6, 0.89], [1.95, 0.81], [2.18, 0.71], [2.3, 0.62],
]);
const shoulder = curve([
  [-2.3, 0.84], [-2.05, 0.92], [-1.4, 0.94], [-0.6, 0.9], [0.4, 0.875], [1.1, 0.865], [1.6, 0.82], [2.0, 0.73], [2.3, 0.57],
]);
const bottom = curve([[-2.3, 0.4], [-2.05, 0.28], [-1.4, 0.2], [0, 0.17], [1.5, 0.17], [2.1, 0.19], [2.3, 0.24]]);

const bump = (x: number, c: number, s: number) => Math.exp(-(((x - c) / s) ** 2));
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function halfWidth(x: number) {
  const p = Math.abs(x / HALF);
  const cap = x > 0 ? Math.pow(Math.max(0, 1 - p ** 11), 0.4) : Math.pow(Math.max(0, 1 - p ** 18), 0.4);
  const base = 0.895 + 0.05 * bump(x, WHEELS.front, 0.42) + 0.065 * bump(x, WHEELS.rear, 0.5);
  return base * cap;
}

/** Control points of one half of the cross-section, floor centre to roof centre. */
function section(x: number): [number, number][] {
  const w = halfWidth(x);
  const yb = bottom(x);
  const ys = shoulder(x);
  const yt = top(x);
  const c = clamp01((yt - ys - 0.09) / 0.32); // 0 on bonnet/boot, 1 on the cabin
  const waist = 0.035 * (1 - bump(x, WHEELS.front, 0.5)) * (1 - bump(x, WHEELS.rear, 0.5));
  return [
    [0, yb],
    [w * 0.55, yb],
    [w * 0.9, yb],
    [w * 0.985, yb + 0.07],
    [w * (0.985 - waist), lerp(yb, ys, 0.42)],
    [w * (1 - waist * 0.5), lerp(yb, ys, 0.74)],
    [w * 1.012, ys - 0.035],
    [w * 0.955, ys + 0.022],
    [w * lerp(0.82, 0.845, c), lerp(ys + (yt - ys) * 0.55, ys + 0.06, c)],
    [w * lerp(0.64, 0.7, c), lerp(ys + (yt - ys) * 0.86, yt - 0.14, c)],
    [w * lerp(0.46, 0.585, c), lerp(yt - 0.006, yt - 0.018, c)],
    [w * 0.28, yt],
    [0, yt],
  ];
}

/** Uniform B-spline through one half section. `s` runs from 0 (floor centre) to 12 (roof centre). */
function ringPoint(P: [number, number][], s: number): [number, number] {
  const n = P.length;
  const at = (k: number): [number, number] =>
    k < 0 ? [-P[-k][0], P[-k][1]] : k >= n ? [-P[2 * n - 2 - k][0], P[2 * n - 2 - k][1]] : P[k];
  const k = Math.min(Math.floor(s), n - 2);
  const t = s - k;
  const b = [(1 - t) ** 3 / 6, (3 * t ** 3 - 6 * t * t + 4) / 6, (-3 * t ** 3 + 3 * t * t + 3 * t + 1) / 6, t ** 3 / 6];
  let z = 0;
  let y = 0;
  for (let q = 0; q < 4; q++) {
    const c = at(k - 1 + q);
    z += b[q] * c[0];
    y += b[q] * c[1];
  }
  return [z, y];
}

/** Height of the upper surface at a point, for seating trim on the body. */
export function topAt(x: number, z: number) {
  const P = section(x);
  for (let s = 12; s > 6; s -= 0.04) {
    const [w, y] = ringPoint(P, s);
    if (w >= Math.abs(z)) return y;
  }
  return ringPoint(P, 6)[1];
}

/** Lofts the whole body as one smooth skin. `aS` marks how far around the section a point sits. */
export function buildBody(nu = 220, nv = 72) {
  const ringSize = nv * 2 - 1;
  const pos: number[] = [];
  const aS: number[] = [];
  for (let i = 0; i <= nu; i++) {
    const a = (i / nu) * Math.PI;
    const x = -Math.cos(a) * HALF * 0.35 + ((2 * i) / nu - 1) * HALF * 0.65; // denser at both ends
    const P = section(x);
    const n = P.length;
    for (let j = 0; j < ringSize; j++) {
      const mirrored = j >= nv;
      const jj = mirrored ? ringSize - 1 - j : j;
      const s = (jj / (nv - 1)) * (n - 1);
      const [z, y] = ringPoint(P, s);
      // Rake the nose and tail so they are not flat walls in profile.
      let px = x;
      if (x > 1.5) px -= 0.88 * (y - 0.47) ** 2 * clamp01((x - 1.5) / 0.8);
      if (x < -1.5) px += 0.9 * Math.max(0, 0.8 - y) ** 2 * clamp01((-x - 1.5) / 0.8);
      pos.push(px, y, mirrored ? -z : z);
      aS.push(s);
    }
  }
  const idx: number[] = [];
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < ringSize - 1; j++) {
      const a = i * ringSize + j;
      const b = a + ringSize;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("aS", new THREE.Float32BufferAttribute(aS, 1));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Lathe around z (the wheel axle). Points are [radius, offset along axle]. */
export function latheZ(points: [number, number][], segments = 64) {
  const g = new THREE.LatheGeometry(points.map(([r, d]) => new THREE.Vector2(r, d)), segments);
  g.rotateX(Math.PI / 2);
  return g;
}
