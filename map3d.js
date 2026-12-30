
import { clear, solids, standOf } from "./raceway.js";
import { trackOf } from "./track.js";
import * as THREE from "./three-188c.min.js";
import { makeNook, ROOM as NOOK, solids as nookSolids } from "./nook.js";
import { WALL, Wall } from "./wall.js";
import { lampy, SKY as HUE } from "./day.js";
import { DAIS, makeRooms } from "./rooms.js";
import { makeEdge, openings, THICK, TOP as EDGE_TOP } from "./edge.js";
import { makeMarks } from "./marks.js";
import { KLINE, klineWide, MAIN, makeKline } from "./kline.js";
const QUANT = new Set(), makeQuant = () => ({}), quantWide = () => 0;
import { COZY, cozyWide, makeCozy } from "./cozy.js";
import { faceDoors } from "./facing.js";
import { makeOuter } from "./outer.js";
import * as market from "./market.js";
import * as house from "./house.js";
import { RoundedBoxGeometry } from "./three-188c.min.js";
export const STATE_COLOR = { blocked: "#F5A524", stuck: "#F25F5C", working: "#5B9BFF", fresh: "#5FD3B0", snooze: "#9AA3AF", done: "#8E979F" };
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.codePointAt(0), 16777619); return x >>> 0; };
let seed = 1;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, pick = (a) => a[Math.floor(rnd() * a.length)];
const reseed = (s) => { seed = (hash(s) % 2147483645) + 1; };
const hsl = (c) => new THREE.Color(c).getHSL({});
const fromHsl = (h, s, l) => "#" + new THREE.Color().setHSL(h, clamp(s, 0, 1), clamp(l, 0, 1)).getHexString();
const shade = (c, d) => { const k = hsl(c); return fromHsl(k.h, k.s, k.l + d); };
export const tint = (c, s, l) => { const k = new THREE.Color(c || "#8A939B").getHSL({}, THREE.SRGBColorSpace); return "#" + new THREE.Color().setHSL(k.h, Math.min(k.s, s), l, THREE.SRGBColorSpace).getHexString(); };
const linear = new Map();
const rgb = (c) => { if (!linear.has(c)) { const k = new THREE.Color(c); linear.set(c, [k.r, k.g, k.b]); } return linear.get(c); };
const SOLID = lampy(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, shadowSide: THREE.DoubleSide }));
const GLOW = new THREE.MeshBasicMaterial({ vertexColors: true });
const GLASS = new THREE.MeshStandardMaterial({ color: "#A9D2DC", transparent: true, opacity: 0.2, roughness: 0.1, depthWrite: false });
class Batch {
  constructor() { this.parts = { solid: [], glow: [], glass: [], ink: [] }; this.chairs = []; this.screens = []; }
  ground() { this.low = counts(this); }
  put(kind, geo, color, m, k = 1) { this.parts[kind].push([geo, rgb(color), m, k]); }
  build(to) {
    for (const [kind, list] of Object.entries(this.parts)) {
      if (!list.length) continue;
      let n = 0, ni = 0;
      for (const [g] of list) { n += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), idx = new Uint32Array(ni);
      let v = 0, i = 0;
      for (const [g, c, m, k] of list) {
        const p = g.attributes.position.array, q = g.attributes.normal.array, e = m.elements, cnt = g.attributes.position.count;
        const sx = e[0] ** 2 + e[1] ** 2 + e[2] ** 2, sy = e[4] ** 2 + e[5] ** 2 + e[6] ** 2, sz = e[8] ** 2 + e[9] ** 2 + e[10] ** 2;
        for (let j = 0; j < cnt; j++) {
          const x = p[j * 3], y = p[j * 3 + 1], z = p[j * 3 + 2], o = (v + j) * 3;
          pos[o] = e[0] * x + e[4] * y + e[8] * z + e[12]; pos[o + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; pos[o + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
          const a = q[j * 3] / sx, b = q[j * 3 + 1] / sy, d = q[j * 3 + 2] / sz;
          const nx = e[0] * a + e[4] * b + e[8] * d, ny = e[1] * a + e[5] * b + e[9] * d, nz = e[2] * a + e[6] * b + e[10] * d, L = Math.hypot(nx, ny, nz) || 1;
          nor[o] = nx / L; nor[o + 1] = ny / L; nor[o + 2] = nz / L;
          col[o] = c[0] * k; col[o + 1] = c[1] * k; col[o + 2] = c[2] * k;
        }
        if (g.index) for (const j of g.index.array) idx[i++] = v + j; else for (let j = 0; j < cnt; j++) idx[i++] = v + j;
        v += cnt;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
      if (kind !== "glass") g.setAttribute("color", new THREE.BufferAttribute(col, 3));
      g.setIndex(new THREE.BufferAttribute(idx, 1));
      const mesh = new THREE.Mesh(g, { solid: SOLID, glow: GLOW, glass: GLASS, ink: GLOW }[kind]);
      mesh.castShadow = kind === "solid" || kind === "glow"; mesh.receiveShadow = kind === "solid"; if (kind === "solid") mesh.userData.solid = true;
      to.add(mesh);
    }
  }
}
const V = new THREE.Vector3(), W = new THREE.Vector3(), Qn = new THREE.Quaternion(), Eu = new THREE.Euler();
const mat = (x, y, z, sx, sy, sz, rx, ry, rz) => new THREE.Matrix4().compose(V.set(x, y, z), Qn.setFromEuler(Eu.set(rx, ry, rz)), W.set(sx, sy, sz));
const at = (g, x, z, ry = 0, s = 1, y = 0) => ({ b: g.b, m: g.m.clone().multiply(mat(x, y, z, s, s, s, 0, ry, 0)) });
const root = (b) => ({ b, m: new THREE.Matrix4() });
const UB = new THREE.BoxGeometry(1, 1, 1), UC = new THREE.CylinderGeometry(1, 1, 1, 18), US = new THREE.SphereGeometry(1, 12, 8), UR = new Map();
function add(g, geo, c, x, y, z, sx, sy, sz, { ry = 0, rx = 0, rz = 0, glow = 0, glass = false, ink = false } = {}) {
  g.b.put(glass ? "glass" : ink ? "ink" : glow ? "glow" : "solid", geo, c, g.m.clone().multiply(mat(x, y, z, sx, sy, sz, rx, ry, rz)), glow || 1);
}
const box = (g, w, h, d, c, x, y, z, o) => add(g, UB, c, x, y + h / 2, z, w, h, d, o);
const cyl = (g, r, h, c, x, y, z, o) => add(g, UC, c, x, y + h / 2, z, r, h, r, o);
const ball = (g, r, c, x, y, z, sy = 1, o) => add(g, US, c, x, y, z, r, r * sy, r, o);
function rbox(g, w, h, d, c, x, y, z, r = 0.1, ry = 0) {
  r = Math.min(r, w / 2.01, h / 2.01, d / 2.01);
  const k = [w, h, d, r].map((v) => v.toFixed(2)).join();
  if (!UR.has(k)) { const q = new RoundedBoxGeometry(w, h, d, 2, r); UR.set(k, q); }
  add(g, UR.get(k), c, x, y + h / 2, z, 1, 1, 1, { ry });
}
function tex(size, draw) {
  const c = document.createElement("canvas"); c.width = c.height = 512;
  draw(c.getContext("2d"), 512);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / size, 1 / size); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
const wood = (c) => tex(4, (g, s) => {
  for (let i = 0; i < 10; i++) for (let x = -rnd() * 200; x < s;) {
    const L = 130 + rnd() * 170, y0 = i * s / 10;
    g.fillStyle = shade(c, (rnd() - 0.5) * 0.09); g.fillRect(x, y0, L, s / 10);
    g.strokeStyle = shade(c, -0.13); g.lineWidth = 1.3; g.strokeRect(x, y0, L, s / 10);
    g.strokeStyle = shade(c, -0.05); g.lineWidth = 0.5;
    for (let k = 0; k < 4; k++) { const y = y0 + rnd() * s / 10; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + L * 0.3, y + 3, x + L * 0.6, y - 3, x + L, y); g.stroke(); }
    x += L;
  }
});
const tile = (c, n, size) => tex(size, (g, s) => {
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    g.fillStyle = shade(c, (rnd() - 0.5) * 0.035); g.fillRect(i * s / n, j * s / n, s / n, s / n);
    g.strokeStyle = shade(c, -0.1); g.lineWidth = 2; g.strokeRect(i * s / n, j * s / n, s / n, s / n);
  }
});
const carpet = (c, size) => tex(size, (g, s) => {
  const tones = [-0.06, -0.035, -0.015, 0.015, 0.035, 0.06].map((d) => shade(c, d));
  g.fillStyle = c; g.fillRect(0, 0, s, s);
  for (let i = 0; i < 26000; i++) { g.fillStyle = pick(tones); g.fillRect(rnd() * s, rnd() * s, 2.4, 2.4); }
});
const terrazzo = (c) => tex(6, (g, s) => {
  g.fillStyle = c; g.fillRect(0, 0, s, s); g.globalAlpha = 0.55;
  for (let i = 0; i < 1500; i++) { g.fillStyle = pick(["#8D8578", "#B9AC98", "#6F7B80", "#C9BDAE", "#A58F7C"]); g.beginPath(); g.ellipse(rnd() * s, rnd() * s, 1 + rnd() * 3.4, 1 + rnd() * 2, rnd() * 3, 0, 7); g.fill(); }
});
const checker = () => tex(3, (g, s) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? "#C9BFB2" : "#7E4A48"; g.fillRect(i * s / 4, j * s / 4, s / 4, s / 4); } });
const FLOORS = {
  stone: () => terrazzo("#CFC9BD"), oak: () => wood("#A9805A"), walnut: () => wood("#7A573E"), ash: () => wood("#B99F80"), rose: () => carpet("#84566A", 3),
  white: () => tile("#B9BEC2", 5, 4), concrete: () => carpet("#6E7276", 9), dark: () => tile("#3B434B", 4, 2.4), checker, lawn: () => carpet("#2B3A38", 9), meadow: () => carpet("#55704F", 9), grass: () => carpet("#3F6B43", 5),
};
const floors = new Map();
function floor(kind) {
  if (!floors.has(kind)) { reseed(kind); floors.set(kind, lampy(new THREE.MeshStandardMaterial({ roughness: kind === "stone" ? 0.5 : 0.9, map: kind[0] === "#" ? carpet(kind, 5) : FLOORS[kind]() }))); }
  return floors.get(kind);
}
const shapeOf = (pts, hole) => {
  const s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
  for (const q of hole ? [hole] : []) s.holes.push(new THREE.Path(q.map(([x, z]) => new THREE.Vector2(x, -z))));
  return s;
};
function flat(to, pts, m, y, hole) {
  const e = new THREE.Mesh(new THREE.ShapeGeometry(shapeOf(pts, hole)), m);
  e.rotation.x = -Math.PI / 2; e.position.y = y; e.receiveShadow = true;
  to.add(e);
  return e;
}
const slab = (g, pts, c, y, h, hole) => {
  const geo = new THREE.ExtrudeGeometry(shapeOf(pts, hole), { depth: h, bevelEnabled: false });
  g.b.put("solid", geo, c, g.m.clone().multiply(mat(0, y, 0, 1, 1, 1, -Math.PI / 2, 0, 0)));
};
const turn = (p, a, cx = 0, cz = 0) => p.map(([x, z]) => [cx + x * Math.cos(a) - z * Math.sin(a), cz + x * Math.sin(a) + z * Math.cos(a)]);
function rrect(w, d, r, n = 6) {
  const o = [], c = [[w / 2 - r, d / 2 - r, 0], [-w / 2 + r, d / 2 - r, 1], [-w / 2 + r, -d / 2 + r, 2], [w / 2 - r, -d / 2 + r, 3]];
  for (const [x, z, k] of c) for (let i = 0; i <= n; i++) { const a = (k + i / n) * Math.PI / 2; o.push([x + Math.cos(a) * r, z + Math.sin(a) * r]); }
  return o;
}
const seam = (r) => ({ west: 1, east: -1 })[r.shape] || 0;
const halfRoom = (w, d, s) => rrect(w, d, 1.2).map(([x, z]) => (x * s > w / 2 - 1.201 ? [s * w / 2, Math.sign(z) * d / 2] : [x, z])).filter(([x, z], i, l) => !i || Math.hypot(x - l[i - 1][0], z - l[i - 1][1]) > 0.01);
const doorX = (r) => seam(r) * (r.w / 2 - (r.annex ? 1.85 : 0.85));
const ngon = (r, n, off = 0) => Array.from({ length: n }, (_, i) => [Math.cos(off + i / n * TAU) * r, Math.sin(off + i / n * TAU) * r]);
const SHAPE = {
  r: (w, d) => rrect(w, d, 0.35), R: (w, d) => rrect(w, d, 1.6), o: (w) => ngon(w / 2, 48), h: (w) => ngon(w / 2, 6), e: (w) => ngon(w / 2, 8, Math.PI / 8),
  mid: (w, d) => [[w / 2, d / 2], [-w / 2, d / 2], [-w / 2, -d / 2], [w / 2, -d / 2]], west: (w, d) => halfRoom(w, d, 1), east: (w, d) => halfRoom(w, d, -1),
  open: (w, d) => (w > 10 && d < w * 0.85 ? rrect(w, d, 1.8, 8) : ngon(w / 2, 40).map(([x, z]) => [x, z * d / w * 1.1])),
};
function mouths(r, p, big) {
  const at = (x, z, gap) => ({ s: nearest(p, [x, z]).s, gap }), s = seam(r), sides = (r.mate || []).map((q) => at(q * r.w, 0, r.d));
  if (r.wrap && !r.annex && !sides.length) { const L = p.reduce((m, a, i) => { const b = p[(i + 1) % p.length]; return m + Math.hypot(b[0] - a[0], b[1] - a[1]); }, 0); return [at(0, r.d, L * (1 - r.wrap))]; }
  if (!big) return [at(doorX(r), r.d, 1.7), ...sides];
  if (!s) return [at(0, r.d, r.w - 0.02), ...sides];
  return [r.annex ? at(doorX(r), r.d, 1.7) : at(s * (r.w / 2 - 1), r.d, 2), ...sides, at(-s * r.w, r.d * 0.12, 2.8)];
}
function outline(r) {
  const p = SHAPE[r.shape](r.w, r.d), e = r.annex;
  if (!e) return p;
  const s = seam(r);
  if (s) {
    const x = s * r.w / 2, out = s * e.dx - e.w / 2, l = [[x, e.top + e.d], [s * out, e.top + e.d], [s * out, e.top], [-x, e.top], ...p.filter(([u, z]) => z < 0 && u * s < 0).sort((a, b) => b[1] - a[1]), [x, -r.d / 2]];
    return s > 0 ? l : l.reverse();
  }
  const q = rrect(e.w, e.d, 0.8).map(([x, z]) => [x, z + e.top + e.d / 2]), n = q.length / 4 * 3, R = Math.max(...p.map(([x]) => x)), up = p.filter(([, z]) => z < -0.01).sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]));
  return [...q.slice(0, n), [-R, e.top], [-R, 0], ...up, [R, 0], [R, e.top], ...q.slice(n)];
}
const offset = (p, k) => p.map(([x, z], i) => { const a = p.at(i - 1), b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x + (b[1] - a[1]) / l * k, z - (b[0] - a[0]) / l * k]; });
export const placed = (r, p) => turn(p, r.rot * Math.PI / 180, r.x, r.z);
export const roomShape = (r) => turn(outline(r), r.rot * Math.PI / 180, r.x, r.z);
export function blob([x0, z0, x1, z1], radius, wob, name) {
  const w = x1 - x0, d = z1 - z0, r = Math.min(radius, w / 2.2, d / 2.2), h = hash(name), ph = [h % 63, (h >>> 6) % 63, (h >>> 12) % 63].map((v) => v / 10);
  const base = rrect(w, d, r, 10), pts = [];
  base.forEach((a, i) => { const b = base[(i + 1) % base.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.8)); for (let k = 0; k < n; k++) pts.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); });
  return pts.map(([x, z], i) => {
    const t = i / pts.length * TAU, o = wob * (0.5 + 0.22 * Math.sin(2 * t + ph[0]) + 0.17 * Math.sin(3 * t + ph[1]) + 0.11 * Math.sin(5 * t + ph[2]));
    const L = Math.hypot(x / w, z / d);
    return [(x0 + x1) / 2 + x + x / w / L * o, (z0 + z1) / 2 + z + z / d / L * o];
  });
}
export function inside([x, z], q) {
  let r = false;
  for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > z) !== (q[j][1] > z) && x < (q[j][0] - q[i][0]) * (z - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) r = !r;
  return r;
}
export function nearest(p, [x, z]) {
  let best = null, s = 0;
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), t = L ? clamp(((x - a[0]) * dx + (z - a[1]) * dz) / L / L, 0, 1) : 0;
    const q = { x: a[0] + dx * t, z: a[1] + dz * t, s: s + L * t };
    q.d = Math.hypot(q.x - x, q.z - z);
    if (!best || q.d < best.d) best = q;
    s += L;
  });
  return best;
}
const walked = (p, s) => { for (let i = 0; ; i = (i + 1) % p.length) { const a = p[i], b = p[(i + 1) % p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!(s > L)) return [a[0] + (b[0] - a[0]) * s / (L || 1), a[1] + (b[1] - a[1]) * s / (L || 1)]; s -= L; } };
const doorCuts = (p, doors) => { const tot = p.reduce((m, a, i) => { const b = p[(i + 1) % p.length]; return m + Math.hypot(b[0] - a[0], b[1] - a[1]); }, 0); return doors.flatMap((q) => [0, tot, -tot].map((o) => [q.s - q.gap / 2 + o, q.s + q.gap / 2 + o])); };
const cutRuns = (cuts, s, L) => { let runs = [[0, L]]; for (const [c0, c1] of cuts) runs = runs.flatMap(([u, v]) => (c1 - s <= u || c0 - s >= v ? [[u, v]] : [[u, c0 - s], [c1 - s, v]].filter(([m, n]) => n - m > 0.02))); return runs; };
function wall(g, p, { h, t, c, doors = [], y = 0 }) {
  const cuts = doorCuts(p, doors);
  let s = 0;
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ry = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (const [u, v] of cutRuns(cuts, s, L)) box(g, v - u + t * 0.55, h, t, c, a[0] + (b[0] - a[0]) * (u + v) / 2 / L, y, a[1] + (b[1] - a[1]) * (u + v) / 2 / L, { ry });
    s += L;
  });
}
const SPILL = 0.275;
function facing(g, p, { t, levels, doors = [], y = 0 }) {
  const n = p.length, dir = p.map((a, i) => { const b = p[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { x: (b[0] - a[0]) / L, z: (b[1] - a[1]) / L, L }; });
  const turns = dir.map((d, i) => {
    const e = dir.at(i - 1), cos = clamp(e.x * d.x + e.z * d.z, -1, 1), half = Math.sqrt((1 + cos) / 2), x = e.z + d.z, z = -e.x - d.x, l = Math.hypot(x, z) || 1;
    return { x: x / l, z: z / l, k: 1 / Math.max(0.5, half), soft: cos > 0.93 };
  });
  const pos = [], nor = [], cuts = doorCuts(p, doors), end = SPILL * t;
  const quad = (a, b, c, d, na, nb) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2], face = (uy * vz - uz * vy) * na[0] + (uz * vx - ux * vz) * na[1] + (ux * vy - uy * vx) * na[2]; for (const [q, m] of face > 0 ? [[a, na], [b, nb], [c, nb], [a, na], [c, nb], [d, na]] : [[a, na], [c, nb], [b, nb], [a, na], [d, na], [c, nb]]) { pos.push(...q); nor.push(...m); } };
  let from = y;
  levels.forEach(([to, c, more], j) => {
    const k0 = t / 2 + more;
    let s = 0;
    dir.forEach((d, i) => {
      for (const [u, v] of cutRuns(cuts, s, d.L)) {
        const N = { x: d.z, z: -d.x, k: 1, soft: false }, open0 = u > 0, open1 = v < d.L, m0 = open0 ? N : turns[i], m1 = open1 ? N : turns[(i + 1) % n], a = p[i], u0 = open0 ? u - end : 0, v1 = open1 ? v + end : d.L;
        const next = p[(i + 1) % n], P = (w, m, k, h) => { const q = m === turns[(i + 1) % n] ? next : m === turns[i] ? a : [a[0] + d.x * w, a[1] + d.z * w]; return [q[0] + m.x * m.k * k, h, q[1] + m.z * m.k * k]; }, face = (m, k) => (m.soft ? [m.x * k, 0, m.z * k] : [N.x * k, 0, N.z * k]);
        for (const [k, q] of [[k0, 1], [-k0, -1]]) quad(P(u0, m0, k, from), P(v1, m1, k, from), P(v1, m1, k, to), P(u0, m0, k, to), face(m0, q), face(m1, q));
        const up = [0, 1, 0]; if (j === levels.length - 1 || levels[j + 1][2] < more) quad(P(u0, m0, k0, to), P(v1, m1, k0, to), P(v1, m1, -k0, to), P(u0, m0, -k0, to), up, up);
        if (open0) quad(P(u0, m0, k0, from), P(u0, m0, -k0, from), P(u0, m0, -k0, to), P(u0, m0, k0, to), [-d.x, 0, -d.z], [-d.x, 0, -d.z]);
        if (open1) quad(P(v1, m1, k0, from), P(v1, m1, -k0, from), P(v1, m1, -k0, to), P(v1, m1, k0, to), [d.x, 0, d.z], [d.x, 0, d.z]);
      }
      s += d.L;
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pos.splice(0)), 3)); geo.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(nor.splice(0)), 3));
    g.b.put("solid", geo, c, g.m.clone()); from = to;
  });
}
function topsOf(b, group) {
  const to = new THREE.Group(); b.build(to);
  for (const e of to.children) e.castShadow = e.receiveShadow = false;
  return group.userData.tops = to;
}
function instead(group, tops, walls) {
  const shown = (o, scene) => { for (; o; o = o.parent) { if (!o.visible) return false; if (o === scene) return true; } return false; };
  const rest = new WeakMap(), e = group.children.find((q) => q.material === SOLID); let full = null;
  e.onBeforeRender = (R, scene, camera, geo) => {
    if (!camera.layers.isEnabled(0) || !shown(tops, scene)) return;
    if (!rest.has(geo)) { const l = geo.index.array, k = new Uint32Array(l.length - walls.reduce((m, [a, b]) => m + b - a, 0)); let from = 0, to = 0; for (const [a, b] of [...walls, [l.length, 0]]) { k.set(l.subarray(from, a), to); to += a - from; from = b; } rest.set(geo, new THREE.BufferAttribute(k, 1)); }
    full = geo.index; geo.index = rest.get(geo);
  };
  e.onAfterRender = (R, scene, camera, geo) => { if (full) { geo.index = full; full = null; } };
}
const span = (b, make) => { const count = () => b.parts.solid.reduce((m, [g]) => m + (g.index ? g.index.count : g.attributes.position.count), 0), from = count(); make(); return [from, count()]; };
export const RIM = [0.42, 0.72];
const SC = 1.32, BOOKS = ["#C75B4E", "#4F7FB5", "#E3BC5C", "#E9E4D8", "#5E9A78", "#7D6AA8"];
function chair(g, x, z, ry = 0, c = "#3C4550") {
  const k = at(g, x, z, ry);
  g.b.chairs.push({ m: k.m, color: c, cut: span(g.b, () => { cyl(k, 0.3, 0.05, "#23292F", 0, 0.02, 0); cyl(k, 0.05, 0.4, "#555E68", 0, 0.05, 0); rbox(k, 0.56, 0.12, 0.54, c, 0, 0.44, 0, 0.05); rbox(k, 0.52, 0.6, 0.1, c, 0, 0.6, 0.27, 0.05); }) });
}
function screen(g, x, y, z, w, h, on, ry = 0, c = "#6BA6FF") {
  const k = at(g, x, z, ry, 1, y);
  box(k, w, h, 0.05, "#14181D", 0, 0, 0); g.b.screens.push({ m: k.m, w, h });
  if (!on) return box(k, w - 0.05, h - 0.05, 0.01, "#2A323B", 0, 0.025, 0.03);
  box(k, w - 0.05, h - 0.05, 0.01, c, 0, 0.025, 0.03, { glow: 1.7 });
  for (let i = 0; i < 4; i++) box(k, w * (0.2 + rnd() * 0.5), 0.025, 0.01, "#E9F2FF", -w * 0.1, h * (0.2 + i * 0.17), 0.037, { glow: 1.6 });
}
function desk(g, x, z, { ry = 0, w = 1.7, n = 2, on = false, top = "#B78A60", ch = true } = {}) {
  const k = at(g, x, z, ry);
  rbox(k, w, 0.07, 0.82, top, 0, 0.72, 0, 0.03);
  for (const s of [-1, 1]) box(k, 0.07, 0.72, 0.7, "#4A525B", s * (w / 2 - 0.1), 0, 0);
  for (let i = 0; i < n; i++) { const mx = (i - (n - 1) / 2) * 0.66; box(k, 0.06, 0.18, 0.06, "#30373F", mx, 0.79, -0.22); screen(k, mx, 0.92, -0.22, 0.62, 0.4, on, (i - (n - 1) / 2) * -0.25); }
  box(k, 0.5, 0.025, 0.17, "#D9DCDF", 0, 0.79, 0.16);
  cyl(k, 0.045, 0.1, pick(["#D96F5B", "#E8E4DA", "#5E8FB8", "#E0B354"]), w / 2 - 0.25, 0.79, 0.1);
  if (rnd() > 0.4) box(k, 0.24, 0.03, 0.32, "#EFECE4", -w / 2 + 0.28, 0.79, 0.06, { ry: 0.3 });
  if (ch) chair(k, 0, 0.82, (rnd() - 0.5) * 0.5);
}
function plant(g, x, z, s = 1) {
  const k = at(g, x, z, rnd() * 6, s);
  cyl(k, 0.26, 0.42, pick(["#D8D2C6", "#A5694B", "#5D666E"]), 0, 0, 0);
  for (let i = 0; i < 8; i++) { const a = rnd() * TAU, r = 0.1 + rnd() * 0.34; ball(k, 0.17 + rnd() * 0.14, pick(["#4B7D57", "#3C6C4A", "#618F60", "#336245"]), Math.cos(a) * r, 0.6 + rnd() * 0.55, Math.sin(a) * r, 0.8); }
}
function tree(g, x, z, s = 1, y = 0) {
  const k = at(g, x, z, rnd() * 6, s, y);
  cyl(k, 0.13, 1.5, "#6B5140", 0, 0, 0);
  for (let i = 0; i < 13; i++) { const a = rnd() * TAU, r = rnd() * 0.95; ball(k, 0.46 + rnd() * 0.36, pick(["#4F7F58", "#40704E", "#648F5F", "#356347"]), Math.cos(a) * r, 1.6 + rnd() * 1.1, Math.sin(a) * r, 0.85); }
}
function sofa(g, x, z, ry, w = 2.4, c = "#C06A55") {
  const k = at(g, x, z, ry), n = Math.round(w / 0.9);
  rbox(k, w, 0.38, 0.95, c, 0, 0.06, 0, 0.12); rbox(k, w, 0.5, 0.28, c, 0, 0.36, -0.36, 0.12);
  for (const s of [-1, 1]) rbox(k, 0.26, 0.34, 0.95, c, s * (w / 2 - 0.13), 0.3, 0, 0.1);
  for (let i = 0; i < n; i++) rbox(k, w / n - 0.22, 0.14, 0.62, shade(c, 0.06), (i - (n - 1) / 2) * (w - 0.5) / n, 0.42, 0.1, 0.06);
  rbox(k, 0.4, 0.34, 0.14, pick(["#E7C46B", "#6D8FA8", "#EDE5D8"]), w * 0.28, 0.5, -0.16, 0.06, 0.3);
}
function shelf(g, x, z, w, ry = 0, h = 1.5) {
  const k = at(g, x, z, ry);
  box(k, w, h, 0.42, "#8A6446", 0, 0, 0);
  for (let r = 0; r < 3; r++) for (let u = -w / 2 + 0.08; u < w / 2 - 0.16;) { const t = 0.08 + rnd() * 0.08; box(k, t, 0.28 + rnd() * 0.12, 0.1, pick(BOOKS), u + t / 2, 0.1 + r * h / 3.1, 0.2); u += t + 0.012; }
  for (let u = -w / 2 + 0.1; u < w / 2 - 0.3;) { const t = 0.1 + rnd() * 0.12; if (rnd() > 0.25) box(k, t, 0.3, 0.24, pick(BOOKS), u + t / 2, h, 0); u += t + 0.03; }
}
function whiteboard(g, x, z, w) {
  const k = at(g, x, z);
  box(k, w, 0.95, 0.07, "#F3F4F2", 0, 0.6, 0);
  for (const s of [-1, 1]) box(k, 0.07, 0.7, 0.4, "#69727B", s * w * 0.42, 0, 0);
  for (let i = 0; i < 6; i++) box(k, 0.2 + rnd() * w * 0.3, 0.035, 0.01, pick(["#3F6FB5", "#C75B4E", "#3E8060"]), -w * 0.28 + rnd() * w * 0.45, 0.72 + i * 0.12, 0.045);
}
function bigScreen(g, x, z, w, on) {
  const k = at(g, x, z), n = Math.floor(w * 4);
  box(k, w, 0.95, 0.09, "#12161B", 0, 0.65, 0); box(k, w * 0.5, 0.65, 0.06, "#3A424B", 0, 0, 0);
  for (let i = 0, v = 0.4; i < n; i++) { v = clamp(v + (rnd() - 0.48) * 0.2, 0.12, 0.75); const up = rnd() > 0.45; box(k, 0.1, 0.08 + rnd() * 0.2, 0.012, on ? (up ? "#6BA6FF" : "#F59BC4") : "#46525C", -w / 2 + 0.2 + i * (w - 0.4) / n, 0.68 + v * 0.8, 0.05, on ? { glow: 1.6 } : {}); }
}
const FLAGS = { FR: ["v", "#3557A8", "#F2F2EE", "#D24848"], NL: ["h", "#C8434A", "#F2F2EE", "#3557A8"], ES: ["h", "#C8434A", "#EDBE4A", "#C8434A"], DE: ["h", "#23262B", "#C8434A", "#EDBE4A"], PL: ["h", "#F2F2EE", "#F2F2EE", "#C8434A"] };
function flag(g, id, x, z) {
  const k = at(g, x, z, 0, 1.25), f = FLAGS[id], R = (u, v, w, h, c, o = 0) => add(k, UB, c, u, 1.85 - v * 0.878 + o * 0.479, v * 0.479 + o * 0.878, w, h, 0.02, { rx: -0.5 });
  cyl(k, 0.035, 2.3, "#C9CED3", -0.6, 0, 0); cyl(k, 0.2, 0.06, "#59626B", -0.6, 0, 0);
  if (f?.[0] === "v") [1, 2, 3].forEach((i) => R((i - 2) * 0.383, 0, 0.383, 0.77, f[i]));
  else if (f) [1, 2, 3].forEach((i) => R(0, (i - 2) * 0.257, 1.15, 0.257, f[i]));
  else if (id === "CZ") { R(0, -0.1925, 1.15, 0.385, "#F2F2EE"); R(0, 0.1925, 1.15, 0.385, "#C8434A"); slab({ b: k.b, m: k.m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 1.85, 0)).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2 - 0.5)) }, [[-0.575, 0.385], [0, 0], [-0.575, -0.385]], "#3557A8", -0.025, 0.05); }
  else if (id === "US") { for (let i = 0; i < 7; i++) R(0, (i - 3) * 0.11, 1.15, 0.11, i % 2 ? "#F2F2EE" : "#C8434A"); R(-0.32, -0.165, 0.5, 0.44, "#3557A8", 0.03); }
  else { R(0, 0, 1.15, 0.77, "#C23B3B"); R(-0.3, -0.12, 0.22, 0.22, "#F2CC55", 0.03); }
}
const FURNISH = {
  trade(g, w, d, on, r) {
    const f = r.flag, n = r.w > 10 ? 3 : r.w > 8.5 || r.shape === "r" ? 2 : 1, rows = r.d > 8 ? 2 : 1, s = [];
    bigScreen(g, f ? -0.5 : 0, -d / 2 + 0.35, w * (f ? 0.55 : 0.74), on);
    for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * (w - 0.3) / n, z = -d / 2 + 2 + j * 2.35; desk(g, x, z, { w: Math.min(2.1, (w - 0.7) / n), n: n > 1 && w / n < 1.9 ? 2 : 3, on, top: "#A97C56" }); s.push([x, z + 0.85]); }
    if (f) flag(g, f, w / 2 - 0.5, -d / 2 + 0.5);
    plant(g, w / 2 - 0.4, d / 2 - 0.5);
    return s;
  },
  lab(g, w, d, on, r) {
    whiteboard(g, -w * 0.15, -d / 2 + 0.4, w * 0.46); shelf(g, -w / 2 + 0.3, d * 0.12, d * 0.42, Math.PI / 2, 1.3);
    r.flag ? flag(g, r.flag, w / 2 - 0.5, -d / 2 + 0.5) : plant(g, w / 2 - 0.5, -d / 2 + 0.5, 1.1);
    desk(g, w * 0.1, -0.15, { on, w: 1.9, top: "#C5A078" });
    if (w > 6) { cyl(g, 0.6, 0.06, "#D9D2C4", w / 2 - 1.05, 0.62, d / 2 - 1.1); cyl(g, 0.07, 0.62, "#59626B", w / 2 - 1.05, 0, d / 2 - 1.1); chair(g, w / 2 - 1.9, d / 2 - 1, -1.4, "#C8794F"); }
    return [[w * 0.1, 0.7]];
  },
  library(g, w, d, on) {
    const small = w < 7, n = small ? 5 : 9, R = w / 2 - 0.45;
    for (let i = 0; i < n; i++) { const a = Math.PI + 0.25 + i * 2.64 / (n - 1); shelf(g, Math.cos(a) * R, Math.sin(a) * R, small ? 1.15 : 1.32, -a - Math.PI / 2, 1.75); }
    if (small) { cyl(g, 1.5, 0.04, "#8E4F4A", 0, 0.01, 0.4); desk(g, 0, -0.5, { w: 1.6, n: 1, on }); plant(g, 1.4, 1.2, 0.9); return [[0, 0.35]]; }
    cyl(g, 2.7, 0.04, "#8E4F4A", 0, 0.01, 0.5); cyl(g, 2.1, 0.04, "#C98F62", 0, 0.025, 0.5);
    sofa(g, -1.5, 0.7, 1.2, 1.5, "#4F7A6C"); sofa(g, 1.5, 0.5, -1.1, 1.5, "#C8894F");
    cyl(g, 0.55, 0.07, "#7A573E", 0, 0.5, 0.9); cyl(g, 0.08, 0.5, "#4A3B30", 0, 0, 0.9); box(g, 0.4, 0.06, 0.3, "#4F7FB5", 0.05, 0.57, 0.85);
    cyl(g, 0.05, 1.6, "#C9B27A", -2.5, 0, -1); ball(g, 0.32, "#FFD58A", -2.5, 1.7, -1, 0.8, { glow: on ? 2 : 1.3 });
    desk(g, 0.2, -2.3, { w: 1.8, n: 1, on });
    return [[0.2, -1.5], [0.9, 1.9]];
  },
  school(g, w, d, on, r) {
    const k = at(g, -0.5, -d / 2 + 0.3), s = [];
    box(k, w * 0.6, 1.05, 0.1, "#2F5D4C", 0, 0.6, 0);
    for (let i = 0; i < 5; i++) box(k, 0.4 + rnd(), 0.04, 0.02, "#E8EFE9", -w * 0.2 + rnd() * w * 0.32, 0.75 + i * 0.15, 0.06);
    r.flag ? flag(g, r.flag, w / 2 - 0.5, -d / 2 + 0.6) : plant(g, w / 2 - 0.5, -d / 2 + 0.6);
    desk(g, -w * 0.36, -d / 2 + 1.5, { w: 1.4, n: 1, on, ry: 0.3, ch: false });
    for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * w / 4.6 + 0.35, z = -d / 2 + 2.6 + j * 1.75;
      rbox(g, 1.15, 0.06, 0.55, "#C99C6B", x, 0.7, z, 0.03); box(g, 0.07, 0.7, 0.4, "#59626B", x - 0.45, 0, z); box(g, 0.07, 0.7, 0.4, "#59626B", x + 0.45, 0, z);
      chair(g, x, z + 0.685, 0, pick(["#5E9A78", "#D08A4E", "#5E86B0"]));
      if (rnd() > 0.4) box(g, 0.3, 0.03, 0.22, pick(["#EFECE4", "#C75B4E", "#4F7FB5"]), x, 0.76, z, { ry: 0.2 });
      s.push([x, z + 0.715, "book"]);
    }
    return [s[1], s[6], s[3], s[4]];
  },
  music(g, w, d) {
    const k = at(g, -0.6, -0.5, 0.5);
    add(k, PIANO, "#16181C", 0, 1.05, 0.9, 0.95, 0.95, 1, { rx: Math.PI / 2 });
    box(k, 1.9, 0.1, 0.36, "#F1EEE6", 0, 0.72, 1.05);
    for (let i = 0; i < 9; i++) box(k, 0.07, 0.05, 0.2, "#16181C", -0.8 + i * 0.2, 0.82, 0.98);
    for (const [a, b] of [[-0.8, 0.7], [0.8, 0.7], [-0.6, -1.4]]) cyl(k, 0.06, 0.7, "#16181C", a, 0, b);
    rbox(k, 1, 0.42, 0.42, "#7A3E3E", 0, 0, 1.75, 0.08);
    for (let i = 0; i < 3; i++) { const x = w * 0.27, z = -d * 0.22 + i * 1.05; cyl(g, 0.1, 0.5, "#59626B", x, 0, z); add(g, US, ["#C8794F", "#8E4F4A", "#D9A95C"][i], x, 0.85, z, 0.36, 0.5, 0.16, { ry: 0.4, rx: -0.5 }); }
    return [[0.25, 1]];
  },
  studio(g, w, d, on) {
    box(g, w * 0.42, 1.6, 0.06, "#E9DFD3", -w * 0.2, 0, -d / 2 + 0.35); box(g, w * 0.42, 0.03, 2.1, "#E9DFD3", -w * 0.2, 0.01, -d / 2 + 1.4); rbox(g, 0.7, 0.5, 0.7, "#D7879F", -w * 0.2, 0.03, -d / 2 + 1.3, 0.1);
    for (const [x, z, a] of [[0.4, -0.6, 0.6], [-w * 0.42, 0.6, -0.6]]) { const k = at(g, x, z, a); cyl(k, 0.04, 1.6, "#30373F", 0, 0, 0); box(k, 0.8, 0.8, 0.2, "#FFF3D8", 0, 1.35, 0, { glow: 1.5 }); }
    const k = at(g, -w * 0.16, 1.1);
    for (let i = 0; i < 3; i++) box(k, 0.05, 1.1, 0.05, "#30373F", Math.cos(i * 2.1) * 0.3, 0, Math.sin(i * 2.1) * 0.3);
    box(k, 0.42, 0.32, 0.42, "#1B1F24", 0, 1.1, 0); desk(g, w * 0.3, 0.1, { n: 2, w: 1.8, on }); shelf(g, w * 0.28, -d / 2 + 0.4, 2.2);
    return [[w * 0.3, 0.95]];
  },
  robots(g, w, d, on) {
    whiteboard(g, -w * 0.2, -d / 2 + 0.4, w * 0.4); desk(g, -w * 0.2, -0.3, { on, n: w > 5.5 ? 3 : 2, w: w > 5.5 ? 2.2 : 1.7 });
    for (let i = 0; i < 3; i++) {
      const k = at(g, w * 0.16 + i * w * 0.15, -d * 0.2 + (i % 2) * 1.5, 0.3 - i * 0.3, 1.15);
      rbox(k, 0.62, 0.66, 0.46, "#DCE2E7", 0, 0.28, 0, 0.14); rbox(k, 0.52, 0.4, 0.42, "#EFF3F5", 0, 1, 0, 0.14); box(k, 0.38, 0.18, 0.02, "#101820", 0, 1.1, 0.21);
      for (const s of [-1, 1]) { ball(k, 0.055, "#5FD8FF", s * 0.1, 1.19, 0.225, 1, { glow: on ? 2.4 : 0.8 }); cyl(k, 0.13, 0.28, "#59626B", s * 0.18, 0, 0); rbox(k, 0.13, 0.5, 0.13, "#A9B4BD", s * 0.4, 0.4, 0.05, 0.06); }
      cyl(k, 0.02, 0.22, "#59626B", 0, 1.4, 0); ball(k, 0.06, "#F59BC4", 0, 1.66, 0, 1, { glow: 1.3 });
    }
    return [[-w * 0.2, 0.55]];
  },
  workshop(g, w, d, on) {
    const peg = at(g, -w * 0.12, -d / 2 + 0.3);
    box(peg, w * 0.62, 1.05, 0.08, "#B98D5E", 0, 0.75, 0);
    for (let i = 0; i < 13; i++) { const x = -w * 0.28 + i * w * 0.046; box(peg, 0.08, 0.4 + rnd() * 0.25, 0.06, pick(["#C75B4E", "#8C97A3", "#E3BC5C", "#4F7FB5"]), x, 1, 0.07); if (rnd() > 0.5) box(peg, 0.24, 0.1, 0.06, "#59626B", x, 1.45, 0.07); }
    rbox(g, w * 0.62, 0.12, 0.95, "#9A7048", -w * 0.12, 0.74, -d / 2 + 0.95, 0.03);
    for (let i = 0; i < 4; i++) box(g, 0.14, 0.74, 0.7, "#6B4B30", -w * 0.4 + i * w * 0.185, 0, -d / 2 + 0.95);
    box(g, 0.5, 0.3, 0.4, "#C75B4E", -w * 0.33, 0.86, -d / 2 + 0.9); cyl(g, 0.14, 0.3, "#5E86B0", -w * 0.1, 0.86, -d / 2 + 0.9); box(g, 0.7, 0.1, 0.3, "#D9DCDF", w * 0.05, 0.86, -d / 2 + 0.95, { ry: 0.4 });
    desk(g, -w * 0.16, 0.7, { on, n: 3, w: 2.5, top: "#C5A078" }); desk(g, w * 0.16, 0.7, { on, n: 2, w: 2, top: "#C5A078" });
    for (const [x, z, s] of [[w * 0.4, -d * 0.3, 1.1], [w * 0.4, -d * 0.08, 0.9], [w * 0.31, -d * 0.32, 0.8]]) rbox(g, s, s * 0.8, s, "#B98D5E", x, 0, z, 0.03, rnd() * 0.4);
    const k = at(g, w * 0.38, d * 0.27, -0.4);
    box(k, 1.3, 1.25, 1.1, "#3A4651", 0, 0, 0); box(k, 1, 0.8, 0.02, "#0E1318", 0, 0.25, 0.56); box(k, 0.9, 0.05, 0.8, "#F06A9B", 0, 1.25, 0);
    return [[-w * 0.16, 1.55], [w * 0.16, 1.55]];
  },
  shop(g, w, d, on) {
    for (let i = 0; i < 11; i++) box(g, w * 0.86 / 11, 0.08, 1.5, i % 2 ? "#F2EDE3" : "#C8504A", -w * 0.43 + (i + 0.5) * w * 0.86 / 11, 2, -d / 2 + 0.8, { rx: 0.3 });
    for (const s of [-1, 1]) cyl(g, 0.05, 2, "#C9CED3", s * w * 0.42, 0, -d / 2 + 1.4);
    shelf(g, -w * 0.22, -d / 2 + 0.45, w * 0.46, 0, 1.4);
    for (let j = 0; j < 2; j++) { rbox(g, w * 0.34, 0.8, 0.8, "#C5A078", -w * 0.22, 0, -0.3 + j * 1.9, 0.05); for (let i = 0; i < 7; i++) rbox(g, 0.32, 0.3, 0.32, pick(["#E3BC5C", "#D7879F", "#5E9A78", "#5E86B0", "#EDE5D8"]), -w * 0.22 + (i - 3) * 0.42, 0.8, -0.3 + j * 1.9 + (rnd() - 0.5) * 0.3, 0.05); }
    const k = at(g, w * 0.26, -0.4);
    rbox(k, 2.4, 0.95, 0.7, "#8A6446", 0, 0, 0, 0.05); box(k, 0.5, 0.3, 0.35, "#30373F", -0.5, 0.95, 0); screen(k, -0.5, 1.25, 0, 0.45, 0.3, on, 0, "#FFC46B");
    for (let i = 0; i < 3; i++) box(k, 0.3, 0.42, 0.2, pick(["#D7879F", "#E3BC5C", "#7FB4A0"]), 0.2 + i * 0.36, 0.95, 0.05);
    plant(g, w / 2 - 0.6, d / 2 - 0.7, 1.2);
    return [[w * 0.26 - 0.3, 0.6], [w * 0.1, 1.6]];
  },
  racks(g, w, d) {
    const n = Math.max(1, Math.floor((w - 0.8) / 1.35));
    for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) {
      const k = at(g, (i - (n - 1) / 2) * 1.35, -d / 2 + 1.05 + r * 2.35);
      box(k, 1.05, 1.95, 1, "#1D232A", 0, 0, 0); box(k, 1.05, 0.04, 1, "#39434D", 0, 1.95, 0);
      for (let j = 0; j < 9; j++) { box(k, 0.88, 0.13, 0.02, "#38424C", 0, 0.12 + j * 0.2, 0.5); for (let q = 0; q < 3; q++) box(k, 0.055, 0.055, 0.02, pick(["#3FE0B0", "#5FB8FF", "#3FE0B0", "#F5A524"]), 0.16 + q * 0.11, 0.16 + j * 0.2, 0.515, { glow: 2.2 }); }
      for (let q = 0; q < 3; q++) box(k, 0.7, 0.02, 0.1, "#11161B", 0, 1.99, -0.3 + q * 0.3);
    }
    return [[-w * 0.2, d / 2 - 0.5], [w * 0.2, d / 2 - 0.5]];
  },
  coins(g, w, d, on) {
    const k = at(g, -w * 0.2, -d * 0.22, 0.2);
    rbox(k, 1.7, 1.7, 1.2, "#6C7883", 0, 0, 0, 0.08); add(k, UC, "#A9B4BD", 0, 0.9, 0.62, 0.5, 0.1, 0.5, { rx: Math.PI / 2 }); box(k, 0.9, 0.08, 0.08, "#DDE3E8", 0, 0.86, 0.7); box(k, 0.08, 0.9, 0.08, "#DDE3E8", 0, 0.45, 0.7);
    for (let i = 0; i < 9; i++) for (let n = 1 + Math.floor(rnd() * 6), j = 0; j < n; j++) cyl(g, 0.19, 0.06, "#E8B94A", w * 0.1 + (i % 3) * 0.46, j * 0.07, -d * 0.28 + Math.floor(i / 3) * 0.46);
    desk(g, w * 0.1, d * 0.17, { on, w: 1.8 });
    return [[w * 0.1, d * 0.17 + 0.85]];
  },
  boxes(g, w, d) {
    for (let i = 0; i < 9; i++) { const s = 0.7 + rnd() * 0.45, x = (rnd() - 0.5) * (w - 1.3), z = -d / 2 + 0.7 + rnd() * (d - 1.6); rbox(g, s, s * 0.8, s, pick(["#B98D5E", "#C9A273", "#A67B4E"]), x, 0, z, 0.02, rnd()); if (rnd() > 0.5) rbox(g, s * 0.7, s * 0.5, s * 0.7, "#D0AE82", x, s * 0.8, z, 0.02, rnd()); }
    return [[0, d / 2 - 0.35]];
  },
  sheets(g, w, d, on, r) {
    for (const [x, z, a, b] of [[-w * 0.2, -d * 0.16, 2.3, 1.1], [w * 0.2, -d * 0.05, 1.7, 1.2], [-w * 0.1, d * 0.22, 1.5, 0.8]]) { const q = rnd(); rbox(g, a, b * 0.8, 1.1, "#9DA1A4", x, 0, z, 0.3, q); rbox(g, a + 0.3, 0.12, 1.4, "#8D9194", x, 0, z, 0.06, q); }
    if (r.flag) flag(g, r.flag, w / 2 - 0.6, -d / 2 + 0.6);
    return [[w * 0.2, d * 0.3]];
  },
  front(g, w, d, on) {
    add(g, COUNTER, "#C5A078", 0, 0, -0.4, 1, 1, 1, { rx: -Math.PI / 2, rz: Math.PI }); chair(g, 0, -0.4, Math.PI); screen(g, 0.7, 0.95, 1.25, 0.5, 0.34, on, Math.PI);
    plant(g, -w * 0.42, -d * 0.3, 1.3); plant(g, w * 0.42, -d * 0.3, 1.3);
    desk(g, 0, 0.45, { ry: Math.PI, w: 1.3, n: 1, on, top: "#C5A078", ch: false });
    return [[0, -0.4, "front"], [-w * 0.2, -0.5], [w * 0.2, -0.5]];
  },
  tiny(g, w, d, on, r) {
    desk(g, -0.2, -d / 2 + 1.05, { w: Math.min(1.9, w - 1), n: 2, on, top: "#C5A078" }); plant(g, w / 2 - 0.5, d / 2 - 0.6, 0.9);
    if (r.flag) flag(g, r.flag, w / 2 - 0.4, -d / 2 + 0.5);
    return [[-0.2, -d / 2 + 1.9]];
  },
};
const extrude = (draw, o) => { const s = new THREE.Shape(); draw(s); return new THREE.ExtrudeGeometry(s, { curveSegments: 14, ...o }); };
const PIANO = extrude((p) => { p.moveTo(-1, 0); p.lineTo(1, 0); p.lineTo(1, -1.2); p.bezierCurveTo(1, -2.6, -0.1, -2, -0.3, -2.8); p.bezierCurveTo(-0.5, -3.2, -1, -3, -1, -2.6); }, { depth: 0.34, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 });
const COUNTER = extrude((s) => { s.absarc(0, 0, 2.3, 0.35, Math.PI - 0.35); s.absarc(0, 0, 1.5, Math.PI - 0.35, 0.35, true); }, { depth: 0.95, bevelEnabled: false });
const FLOOR_OF = { trade: "ash", lab: "ash", library: "walnut", school: "oak", music: "walnut", studio: "rose", robots: "white", workshop: "concrete", shop: "checker", racks: "dark", coins: "dark", boxes: "concrete", sheets: "concrete", tiny: "ash", front: "oak" };
const edge = makeEdge({ add, at, box, cyl, UB, pick, rnd, shade, BOOKS });
const ROOMS = makeRooms({ add, at, ball, box, cyl, rbox, slab, UB, UC, US, pick, rnd, base: FURNISH, chair, desk, flag, plant, screen, shelf, sofa, whiteboard, bigScreen });
const TRIO = ["#6FA79E", "#CDA766", "#BE8292"];
function annex(out, g, r, on, a) {
  const e = r.annex, dx = e.dx || 0, way = doorX(r), k = at(g, dx, e.top + e.d / 2), p = rrect(e.w, e.d, 0.8), seats = [], P = 1.74, aisle = 1.7, from = counts(g.b);
  const lay = (pts, kind, x, z, y) => { const q = new THREE.Vector3(x, 0, z).applyMatrix4(g.m), m = flat(out, pts, floor(kind), y); m.position.set(q.x, y, q.z); m.rotation.set(-Math.PI / 2, 0, -a); };
  lay(p, ROOMS[r.theme]?.floor || FLOOR_OF[r.kind], dx, e.top + e.d / 2, 0.035); lay(rrect(1.9, 1.6, 0.05), "stone", way, e.top - 0.45, 0.045);
  const bank = (cx, z, n, one) => {
    const L = n * P;
    rbox(k, L - 0.06, 0.09, 1, "#C5A078", cx, 0.95, z, 0.03);
    for (const q of [-1, 1]) box(k, 0.09, 0.95, 0.85, "#4A525B", cx + q * (L / 2 - 0.2), 0, z);
    for (let i = 0; i < n; i++) {
      const x = cx + (i - (n - 1) / 2) * P, f = at(k, x, z, 0, SC), q = new THREE.Vector3(x, 0, z + 1.1).applyMatrix4(k.m);
      box(f, 0.05, 0.14, 0.05, "#30373F", 0, 0.76, -0.2); screen(f, 0, 0.86, -0.2, 0.74, 0.42, on); box(f, 0.46, 0.02, 0.16, "#D9DCDF", 0, 0.76, 0.14); chair(f, 0, 0.8, (rnd() - 0.5) * 0.4, "#46505C");
      seats.push({ x: q.x, z: q.z, step: one(i) });
    }
  };
  const coffee = (x, z, ry, s) => {
    const f = at(k, x, z, ry, s);
    box(f, 0.95, 0.95, 0.6, "#EEEAE2", 0, 0, 0); box(f, 1, 0.05, 0.65, "#C5A078", 0, 0.95, 0); box(f, 0.36, 0.42, 0.34, "#30373F", -0.18, 1, 0); box(f, 0.2, 0.05, 0.05, "#D9DCDF", -0.18, 1.2, 0.19);
    for (const q of [0, 1]) cyl(f, 0.06, 0.12, "#F6F3EA", 0.18 + q * 0.17, 1, 0.06);
  };
  const steps = e.steps || [], far = (e.w - 1.4) / 2 - P;
  if (e.trio) {
    [-far, 0, far].forEach((x, i) => box(k, 2 * P + 0.3, 0.04, e.d - 1.9, TRIO[i], x, 0, 0.03));
    for (let j = 0; j < e.rows; j++) for (const c of [-1, 0, 1]) bank(c * far, -e.d / 2 + 1.6 + j * 2.75, (j + c) % 2 ? 2 : 1, () => steps.findIndex(([, rows]) => j < rows));
    coffee(0.95 - e.w / 2, e.d / 2 - 2.35, Math.PI / 2, 0.92);
  } else {
    const less = e.seats ? e.cols * e.rows - e.seats : 0;
    for (let j = 0; j < e.rows; j++) for (const s of [-1, 1]) {
      const n = s < 0 ? Math.ceil(e.cols / 2) - (j === e.rows - 1 ? less : 0) : Math.floor(e.cols / 2);
      bank(s * (aisle + n * P) / 2, -e.d / 2 + 1.25 + j * 2.75, n, (i) => { const near = s < 0 ? n - 1 - i : i; return steps.findIndex(([cols, rows, less]) => j < rows && near < (s < 0 ? Math.ceil(cols / 2) - (j === rows - 1 ? less : 0) : Math.floor(cols / 2))); });
    }
    if (less) coffee(-aisle / 2 - (Math.ceil(e.cols / 2) - 0.5) * P, -e.d / 2 + 1.25 + (e.rows - 1) * 2.75, 0, 1);
  }
  seats.sort((a, b) => a.step - b.step);
  for (const s of [-1, 1]) plant(k, s * (e.w / 2 - 0.6), e.d / 2 - 0.65, 0.95);
  const lane = far / 2 + P / 4, doors = [...(e.trio ? [[lane, 1.8], [-lane, 1.8]] : [[0, 2.2]]).map(([x, gap]) => ({ s: nearest(p, [x, e.d / 2]).s, gap })), { s: nearest(p, [way - dx, -e.d / 2]).s, gap: way ? 1.6 : 2 }];
  doors.push(...more(["desks", r.name, e.w, e.d, way - dx], p, footprints(g.b, k.m, from), doors, (x, z) => z < 0.1 - e.d / 2));
  return { seats, k, p, doors };
}
const opened = new Map();
function more(key, p, taken, doors, shut) { const k = key.join(); if (!opened.has(k)) opened.set(k, openings(p, taken, doors, inside, nearest, shut)); return opened.get(k); }
const counts = (b) => Object.fromEntries(Object.entries(b.parts).map(([k, l]) => [k, l.length]));
function footprints(b, m, from = {}) {
  const back = m.clone().invert(), M = new THREE.Matrix4(), out = [];
  for (const [kind, l] of Object.entries(b.parts)) for (const [geo, , q] of l.slice(from[kind] || 0)) {
    if (!geo.boundingBox) geo.computeBoundingBox();
    const e = geo.boundingBox.clone().applyMatrix4(M.multiplyMatrices(back, q));
    if (e.max.y > 0.16 && e.min.y < 2.2) out.push([e.min.x, e.min.z, e.max.x, e.max.z, e.max.y]);
  }
  return out;
}
export function buildRoom(r, on, hot, sat) {
  const own = ROOMS[r.theme];
  floor(own ? own.floor : FLOOR_OF[r.kind]);
  reseed(r.name + (own ? r.theme : r.kind));
  const out = new THREE.Group(), b = new Batch(), a = r.rot * Math.PI / 180, g = at(root(b), r.x, r.z, -a), p = SHAPE[r.shape](r.w, r.d), ground = own ? own.floor : FLOOR_OF[r.kind];
  const fl = flat(out, p, floor(ground), 0.035);
  fl.position.set(r.x, 0.035, r.z); fl.rotation.set(-Math.PI / 2, 0, -a);
  const big = own?.wide && r.mate, doors = r.shape === "open" ? [] : mouths(r, p, big);
  const [kw, kd] = { r: [0.84, 0.82], R: [0.8, 0.78], o: [0.72, 0.7], h: [0.74, 0.7], e: [0.78, 0.76], open: [1, 1], mid: [0.95, 0.9], west: [0.95, 0.9], east: [0.95, 0.9] }[r.shape], round = r.kind === "library";
  const w = (round ? r.w * 0.93 : r.w * kw + 0.5) / SC, d = (round ? r.d * 0.93 : r.d * kd + 0.5) / SC, f = at(g, 0, 0, 0, SC);
  const k = own?.fit ? Math.min(1, w / own.fit[0], d / own.fit[1]) : 1;
  const seats = (own ? own.make : FURNISH[r.kind])(at(f, 0, 0, 0, k), w / k, d / k, on, r, sat).map(([x, z, how]) => [x * k, z * k, how]);
  const taken = footprints(b, g.m, b.low);
  const extra = r.annex && annex(out, g, r, on, a), bench = extra ? extra.seats : [], solids = extra ? footprints(b, g.m, b.low) : taken;
  if (r.shape !== "open" && !big && doors[0].gap < 3) doors.push(...more([r.name, r.theme || r.kind, r.shape, r.w, r.d, !!r.mate, !!extra], p, taken, doors, (x, z) => extra && z > r.d / 2 - 0.1));
  reseed(`${r.name} edge`);
  if (r.shape !== "open") edge(g, p, doors, ground);
  if (extra) edge(extra.k, extra.p, extra.doors, ground);
  b.build(out); out.userData.chairs = b.chairs; out.userData.screens = b.screens;
  const rim = outline(r), gaps = [...doors.filter((q) => q.gap < 3).map((q) => [walked(p, q.s), q.gap]), ...(extra ? extra.doors.map((q) => { const e = walked(extra.p, q.s); return [[e[0] + (r.annex.dx || 0), e[1] + r.annex.top + r.annex.d / 2], q.gap]; }) : [])].map(([q, gap]) => ({ ...nearest(rim, q), gap })).filter((q) => q.d < 0.25);
  const beyond = (q) => { const [x, z] = walked(rim, Math.max(0, q.s - 0.05)), [u, v] = walked(rim, q.s + 0.05), L = Math.hypot(u - x, v - z) || 1, n = [(v - z) / L * 0.5, (x - u) / L * 0.5], k = inside([q.x + n[0], q.z + n[1]], rim) ? -1 : 1; return [q.x + n[0] * k, q.z + n[1] * k]; };
  if (hot) out.add(ring(r, gaps, STATE_COLOR[hot], ...RIM, 0.06));
  const world = (m, x, z) => { const q = new THREE.Vector3(x, 0, z).applyMatrix4(m); return { x: q.x, z: q.z }; }, away = (q, l) => l.reduce((d, e) => Math.min(d, Math.hypot(e.x - q.x, e.z - q.z)), 99);
  let free = null, stands = null;
  const floorSpots = () => {
    if (free) return free;
    free = [];
    const gap = ([x0, z0, x1, z1], x, z) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1)), open = r.shape === "open";
    const front = (x, z, k) => open || inside([x, z + k], p) && nearest(p, [x, z + k]).d > 0.12;
    for (let z = -r.d / 2; z <= r.d / 2; z += 0.22) for (let x = -r.w / 2; x <= r.w / 2; x += 0.22) {
      if (!inside([x, z], p)) continue;
      const room = taken.reduce((d, q) => Math.min(d, gap(q, x, z)), open ? 9 : nearest(p, [x, z]).d - 0.15);
      if (room > 0.34 && front(x, z, 0.62)) free.push({ ...world(g.m, x, z), near: z, room, edge: nearest(p, [x, z]).d, tall: front(x, z, 0.95), legs: taken.every((q) => gap(q, x, z + 0.6) > 0.3) });
    }
    return free;
  };
  const own_ = [];
  for (const [x, z, how] of seats) {
    const q = world(f.m, x, z);
    if (b.chairs.some(({ m }) => Math.hypot(m.elements[12] - q.x, m.elements[14] - q.z) < 0.4)) { own_.push({ ...q, how }); continue; }
    let best = null, far = 1e9;
    for (const e of floorSpots()) if (e.edge > 0.46) { const v = Math.hypot(e.x - q.x, e.z - q.z) + (e.tall && e.legs ? 0 : 20) + (away(e, own_) < 1.3 ? 50 - 20 * away(e, own_) : 0); if (v < far) { far = v; best = e; } }
    if (best && away(best, own_) > 1.1) own_.push({ ...best, floor: true });
  }
  const chairs = [...own_, ...bench], beside = own_.map((q) => ({ x: q.x + 0.95 * Math.cos(a), z: q.z + 0.95 * Math.sin(a) }));
  const standing = () => {
    if (stands) return stands;
    stands = [];
    while (!bench.length && stands.length < 16) {
      const l = [...own_, ...beside, ...stands]; let best = null, top = 1.42;
      for (const q of floorSpots()) if (q.room > 0.42 && q.tall) { const v = Math.min(away(q, l), 2.1) + q.near * 0.02; if (v > top) { top = v; best = q; } }
      if (!best) break;
      stands.push(best);
    }
    return stands;
  };
  const spot = (i) => { const q = chairs[i] || standing()[i - chairs.length] || world(f.m, 0, d / 2 - 0.35); return { x: q.x, z: q.z, ry: -a, chair: i < chairs.length && !q.floor && (q.how || true), bench: i >= own_.length && i < chairs.length }; };
  const fits = (n) => (n <= chairs.length ? n : Math.min(n, chairs.length + standing().length));
  const around = (me, people, kids, n) => {
    const out = [];
    while (out.length < n) {
      let best = null, top = Infinity;
      for (const q of floorSpots()) {
        const l = Math.hypot(q.x - me.x, q.z - me.z), v = l - (q.z - me.z) * 0.25;
        if (v < top && l > 1.15 && l < 4.6 && away(q, people) > 1.35 && away(q, kids) > 1.02 && away(q, out) > 1.02) { top = v; best = q; }
      }
      if (!best) break;
      out.push({ x: best.x, z: best.z, ry: -a + clamp((me.x - best.x) * 0.28, -0.6, 0.6) });
    }
    return out;
  };
  const sign = own?.sign?.(at(f, 0, 0, 0, k), w / k, d / k) || null;
  const exit = world(g.m, doorX(r), nearest(p, [doorX(r), r.d]).z + 0.5), gates = r.shape === "open" ? [] : gaps.map((q) => world(g.m, ...beyond(q)));
  return { group: out, flex: !!own?.flex, solids, hot, gaps, sign, wall: r.shape === "open" ? null : { p: turn(p, a, r.x, r.z), t: THICK, h: EDGE_TOP, doors }, spot, fits, around, chairs: chairs.length, own: own_.length, exit, gates: extra && gaps.length ? gates : [exit, ...gates] };
}
export function ring(r, gaps, color, a, b, y) {
  const p = outline(r), cuts = doorCuts(p, gaps), m = (a + b) / 2, h = (b - a) / 2, P = []; let s = 0;
  const tri = (...l) => { for (const [x, z] of l) P.push(x, -z, 0); }, n = p.map((q, i) => { const e = p[(i + 1) % p.length], L = Math.hypot(e[0] - q[0], e[1] - q[1]) || 1; return [(e[1] - q[1]) / L, (q[0] - e[0]) / L, L]; });
  const disc = (x, z) => { for (let i = 0; i < 14; i++) tri([x, z], ...[i, i + 1].map((k) => [x + h * Math.cos(k * TAU / 14), z + h * Math.sin(k * TAU / 14)])); };
  p.forEach(([x, z], i) => {
    const [u, v, L] = n[i], [u0, v0] = n.at(i - 1), on = (t, k) => [x - v * t + u * k, z + u * t + v * k];
    for (const [f, t] of cutRuns(cuts, s, L)) { tri(on(f, a), on(t, a), on(t, b), on(f, a), on(t, b), on(f, b)); if (f > 0) disc(...on(f, m)); if (t < L) disc(...on(t, m)); }
    const w = Math.atan2(u0 * v - v0 * u, u0 * u + v0 * v), A = Math.atan2(v0, u0), N = Math.ceil(Math.abs(w) / 0.2), at = (k, q) => [x + q * Math.cos(A + w * k / N), z + q * Math.sin(A + w * k / N)];
    if (w > 0.001 && !cuts.some(([c, d]) => c < s && s < d)) for (let k = 0; k < N; k++) tri(at(k, a), at(k, b), at(k + 1, b), at(k, a), at(k + 1, b), at(k + 1, a));
    s += L;
  });
  const e = new THREE.Mesh(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(P), 3)), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
  e.rotation.set(-Math.PI / 2, 0, -r.rot * Math.PI / 180); e.position.set(r.x, y, r.z);
  return e;
}
const doorSide = (hall, b) => ((hall.box[1] + hall.box[3]) / 2 <= (b[1] + b[3]) / 2 + 1 ? 1 : -1);
const rugOf = (r) => { const q = placed(r, outline(r)), a = [0, 1].flatMap((i) => [Math.min, Math.max].map((f) => f(...q.map((v) => v[i])))), k = 1.8; return turn(rrect(a[1] - a[0] + 2 * k, a[3] - a[2] + 2 * k, 2.4, 10), 0, (a[0] + a[1]) / 2, (a[2] + a[3]) / 2); };
export const GATE = 12, ROAD = 10;
const flush = (p, q) => {
  const tot = p.reduce((m, a, i) => { const b = p[(i + 1) % p.length]; return m + Math.hypot(b[0] - a[0], b[1] - a[1]); }, 0);
  return [-1, 1].every((e) => { const [u, v] = walked(p, (((q.s + e * GATE / 2) % tot) + tot) % tot); return Math.hypot(u - q.x, v - q.z) > GATE / 2 - 0.05; });
};
const mouth = (p, q) => {
  const tot = p.reduce((m, a, i) => { const b = p[(i + 1) % p.length]; return m + Math.hypot(b[0] - a[0], b[1] - a[1]); }, 0);
  if (!flush(p, q)) for (let d = 0.5; d < 24; d += 0.5) for (const e of [-d, d]) { const m = nearest(p, walked(p, (((q.s + e) % tot) + tot) % tot)); if (flush(p, m)) return { ...m, gap: GATE }; }
  return { ...q, gap: GATE };
};
const opposite = (a, b, i, t, [from, to]) => {
  const edge = (o, q, t) => {
    const e = q.box[1 - i] + q.box[3 - i] > o.box[1 - i] + o.box[3 - i] ? 1 : -1; let far = -Infinity;
    o.out.forEach((u, k) => { const v = o.out[(k + 1) % o.out.length]; if (u[i] > t !== v[i] > t) far = Math.max(far, e * (u[1 - i] + (v[1 - i] - u[1 - i]) * (t - u[i]) / (v[i] - u[i]))); });
    return far > -Infinity ? nearest(o.out, i ? [e * far, t] : [t, e * far]) : null;
  };
  for (let d = 0; d <= to - from; d += 0.5) for (const u of d ? [t - d, t + d] : [t]) if (u > from && u < to) { const l = [edge(a, b, u), edge(b, a, u)]; if (l[0] && l[1] && flush(a.out, l[0]) && flush(b.out, l[1])) return l.map((q) => ({ ...q, gap: GATE })); }
  return null;
};
export function plan(hosts, at) {
  const B = hosts.map((h) => ({ name: h.name, box: h.box, rooms: h.rooms || [], out: blob(h.box, 10, 4.6, h.name), gates: [],
    dock: h.dock, halls: h.halls.map((x) => { const out = blob(x.box, 4.8, 1.7, h.name + x.name), side = doorSide(x, h.box), open = x.name === "Ungrouped"; const door = nearest(out, [x.door ?? (x.box[0] + x.box[2]) / 2 + ((hash(x.name) % 9) - 4) / 14 * (x.box[2] - x.box[0]) / 2, side > 0 ? x.box[3] + 9 : x.box[1] - 9]);
      const own = (h.rooms || []).filter((r) => r.group === x.name), one = !open && own.length === 1 && own[0];
      const kline = !open && !one && KLINE.has(x.name), main = { ...door, gap: Math.min(kline ? MAIN : 8, (x.box[2] - x.box[0]) / 3) };
      return { ...x, out, side, open, kline, quant: !open && !one && QUANT.has(x.name), cozy: !open && !one && COZY.has(x.name), bare: open || !!one, rug: one && !x.mounts?.length ? rugOf(one) : out, doors: [main] }; }) }));
  const paths = [], joined = B.slice(0, 1), rest = B.slice(1);
  const face = (o, q, z) => { const m = (o.box[0] + o.box[2]) / 2, east = q.box[0] > o.box[0]; return nearest(o.out, o.out.filter(([x]) => x > m === east).reduce((a, p) => (Math.abs(p[1] - z) < Math.abs(a[1] - z) ? p : a))); };
  const docked = (a, b) => (a.dock?.to === b.name ? a.dock : b.dock?.to === a.name ? b.dock : null);
  while (rest.length) {
    let best = null;
    for (const a of joined) for (const b of rest) {
      const [p, q] = [a.box, b.box], over = (i) => [Math.max(p[i], q[i]), Math.min(p[i + 2], q[i + 2])], mx = over(0), mz = over(1);
      const dock = docked(a, b), gap = dock ? -1 : Math.max(mx[0] - mx[1], 0) + Math.max(mz[0] - mz[1], 0);
      const side = mz[1] - mz[0] > 8 ? 1 : mx[1] - mx[0] > 8 ? 0 : null, aim = mz[1] - mz[0] > 8 ? [null, (mz[0] + mz[1]) / 2] : mx[1] - mx[0] > 8 ? [(mx[0] + mx[1]) / 2, null] : [null, null];
      if (!best || gap < best.gap) best = { gap, a, b, aim, dock, side, over: side ? mz : mx };
    }
    const mid = (bx, o) => [best.aim[0] ?? (best.aim[1] == null ? (o[0] + o[2]) / 2 : (o[0] + o[2]) / 2), best.aim[1] ?? (o[1] + o[3]) / 2], { a, b } = best;
    const { dock, side, over } = best, [ga, gb] = !dock && side !== null && opposite(a, b, side, best.aim[side], over) || [mouth(a.out, dock ? face(a, b, dock.z) : nearest(a.out, mid(a.box, b.box))), mouth(b.out, dock ? face(b, a, dock.z) : nearest(b.out, mid(b.box, a.box)))];
    a.gates.push(ga); b.gates.push(gb);
    paths.push([[ga.x, ga.z], [gb.x, gb.z]]);
    joined.push(b); rest.splice(rest.indexOf(b), 1);
  }
  for (const b of B) for (const r of b.rooms) if (r.boss) { r.ways = b.halls.map((h) => ({ a: Math.atan2((h.box[1] + h.box[3]) / 2 - r.z, (h.box[0] + h.box[2]) / 2 - r.x), color: h.open ? "#9AA6B0" : tint(h.color, 0.55, 0.56) })).sort((p, q) => ((p.a + 1.5 * Math.PI) % TAU + TAU) % TAU - ((q.a + 1.5 * Math.PI) % TAU + TAU) % TAU); b.island = { x: r.x, z: r.z, r: r.w / 2 }; }
  const all = [Math.min(...B.map((b) => b.box[0])), Math.min(...B.map((b) => b.box[1])), Math.max(...B.map((b) => b.box[2])), Math.max(...B.map((b) => b.box[3]))];
  const office = at ? { x: at.x, z: at.z, ...OFFICE } : null;
  if (office) {
    const hw = YARD.w / 2, hd = YARD.d / 2, zc = office.z + YARD.z, aim = ({ x, z }) => (Math.abs(x - office.x) - hw > Math.abs(z - zc) - hd ? [x, clamp(z, zc - hd + 15, zc + hd - 15)] : [clamp(x, office.x - hw + 15, office.x + hw - 15), z]);
    const T = terrace(office), mid = [office.x, office.z + YARD.z], ways = B.map((b) => {
      const near = [clamp(mid[0], b.box[0] + 8, b.box[2] - 8), clamp(mid[1], b.box[1] + 8, b.box[3] - 8)], ga = mouth(b.out, nearest(b.out, [(mid[0] + near[0]) / 2, (mid[1] + near[1]) / 2])), gb = nearest(T, aim(ga)), a = [ga.x, ga.z], c = [gb.x, gb.z];
      const L = Math.hypot(c[0] - a[0], c[1] - a[1]), clear = B.every((o) => o === b || Array.from({ length: 25 }, (_, i) => i / 24).every((t) => gapTo(o.box, a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t) > 2));
      return { b, ga, a, c, L, clear };
    }).sort((p, q) => p.L - q.L);
    for (const w of ways.filter((w, i) => !i || w.clear && w.L < 130)) { w.b.gates.push(w.ga); paths.push(Object.assign([w.a, w.c], { flare: 3 })); }
    for (const [i, v] of [office.x - YARD.w / 2 - 2, office.z + YARD.z - YARD.d / 2 - 2, office.x + YARD.w / 2 + 2, office.z + YARD.z + YARD.d / 2 + 2].entries()) all[i] = i < 2 ? Math.min(all[i], v) : Math.max(all[i], v);
  }
  for (const b of B) {
    const walled = b.halls.filter((x) => x.kline || x.quant || x.cozy), info = walled.map((x) => ({ many: x.kline, box: x.box, out: x.out, front: x.side > 0 ? "s" : "n", want: x.door, rooms: b.rooms.filter((r) => r.group === x.name).map(roomShape),
      wide: (f) => (x.kline ? (f === (x.side > 0 ? "s" : "n") ? x.doors[0].gap : klineWide) : x.quant ? quantWide(x.box, f, x.side, b.box) : cozyWide(x.box, f)),
      shut: (u, v) => !inside([u, v], b.out) || nearest(b.out, [u, v]).d < (x.cozy ? 0.9 : 1.2) || b.halls.some((q) => q !== x && gapTo(q.box, u, v) < 0.6) }));
    const set = faceDoors(info, b.halls.filter((x) => x.bare && !x.open), b.halls.filter((x) => x.open), b.gates, { inside, nearest });
    walled.forEach((x, i) => {
      const { rooms, shut } = info[i];
      if (x.kline) x.doors = kline.gates(x.out, x.doors[0], rooms, shut, set[i].set, info[i].front, set[i].more);
      else if (x.quant) [x.quant, x.doors] = quantDoors({ box: x.box, out: x.out, front: x.side, want: x.door, rooms, b: b.box, shut, set: set[i].set });
      else { const l = cozy.gates(x.out, x.doors[0], rooms, shut, set[i].set); if (l.length) x.doors = l; x.solid = cozy.solid(x.out); }
    });
  }
  const core = [...all], P = { buildings: B, paths, box: all, core, office, home: null };
  if (!office) return P;
  const yard = terrace(office), seat = (least) => house.place([office.x - YARD.w / 2, office.z + YARD.z - YARD.d / 2, office.x + YARD.w / 2, office.z + YARD.z + YARD.d / 2], B.map((b) => b.box), (x, z) => paths.some((p) => inside([x, z], band(p, ROAD + 2))), least);
  const fits = (home) => home.paths.length < 2 || trackOf({ ...P, paths: [...paths, ...home.paths], home }, yard) || !trackOf({ ...P }, yard);
  for (const least of [0, 16, 32, 48]) { const home = seat(least); if (!home) break; if (fits(home)) { P.home = home; break; } }
  if (P.home) { const { home } = P; paths.push(...home.paths); all[2] = Math.max(all[2], home.x + 45); all[3] = Math.max(all[3], home.z + house.PLOT.d / 2 + 2); }
  return P;
}
const FOUR = 5.7;
const INTO = 3;
const gapTo = ([x0, z0, x1, z1], x, z) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));
export function band(path, w = ROAD) {
  const [a, b] = path, flare = path.flare || 0, deep = flare ? 7 : INTO;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L, l = [], r = [];
  for (let i = 0; i <= 24; i++) { const t = (i / 24 * (L + INTO + deep) - INTO) / L, k = path.straight ? 0 : Math.sin(clamp(t, 0, 1) * Math.PI) * L * 0.08, x = a[0] + (b[0] - a[0]) * t + nx * k, z = a[1] + (b[1] - a[1]) * t + nz * k, e = clamp(1 - (1 - t) * L / Math.min(6, L * 0.7), 0, 1), h = w / 2 + flare * e * e; l.push([x + nx * h, z + nz * h]); r.push([x - nx * h, z - nz * h]); }
  return [...l, ...r.reverse()];
}
const PINK = "#F06A9B", BRASS = "#BE9553", WALNUT = "#75503C";
const OFFICE = { w: 32, d: 19, rot: 0, shape: "r" };
const YARD = { w: 52, d: 43.5, z: 2.25 };
export const terrace = (o) => turn(rrect(YARD.w, YARD.d, 6, 10), 0, o.x, o.z + YARD.z);
const DOORS = [{ x: 0, z: OFFICE.d / 2, gap: 5.2 }, ...[-1, 1].flatMap((q) => [{ x: q * OFFICE.w / 2, z: -4.4, gap: 4.4, side: q }, { x: q * 8.2, z: -OFFICE.d / 2, gap: 3.2 }])];
export const officeDoors = (o) => DOORS.map((q) => ({ ...q, x: o.x + q.x, z: o.z + q.z }));
const starShape = (g, r, y, c, x, z, o = {}) => { for (let i = 0; i < 8; i++) { const q = i * TAU / 8 + TAU / 16; box(g, r * 0.56, o.h || 0.04, r * 0.17, c, x + Math.cos(q) * r * 0.64, y, z + Math.sin(q) * r * 0.64, { ry: -q, ...o }); } cyl(g, r * 0.2, o.h || 0.04, c, x, y, z, o); };
function lantern(g, x, z, h = 2.6) { cyl(g, 0.34, 0.16, "#2B333C", x, 0, z); cyl(g, 0.09, h, "#2B333C", x, 0, z); ball(g, 0.36, "#FFE0A6", x, h + 0.25, z, 1, { glow: 1.9 }); cyl(g, 0.3, 0.08, BRASS, x, h + 0.58, z); }
export function buildOffice(o, sites = []) {
  reseed("office");
  const out = new THREE.Group(), b = new Batch(), g = root(b), { x: X, z: Z, w: Wd, d: D } = o, TERRACE = terrace(o), F = Z + D / 2, k = at(g, X, Z), HOLE = turn(rrect(Wd - 0.3, D - 0.3, 0.2), 0, X, Z);
  slab(g, TERRACE, "#8F8C82", -0.06, 0.04, HOLE);
  slab(g, turn(rrect(Wd + 2.2, D + 2.2, 1.3), 0, X, Z), BRASS, -0.05, 0.07, HOLE); slab(g, turn(rrect(Wd + 1.9, D + 1.9, 1.2), 0, X, Z), "#D3CCBE", 0.01, 0.02, HOLE);
  slab(g, turn(rrect(23.4, 14, 1.6), 0, X, F + 7.2), BRASS, -0.05, 0.072); slab(g, turn(rrect(23, 13.6, 1.45), 0, X, F + 7.2), "#D3CCBE", 0.01, 0.024);
  const wallBox = (w, h, d, x, z) => { box(k, w, h, d, WALNUT, x, 0, z); box(k, w + 0.1, 0.14, d + 0.12, BRASS, x, h, z); };
  const rug = (w, d, x, z) => { box(k, w + (w < d ? 0.4 : 0), 0.03, d + (w < d ? 0 : 0.4), BRASS, x, 0.045, z); box(k, w, 0.03, d, "#A8406A", x, 0.06, z); };
  const post = (x, z) => { cyl(k, 0.15, 0.95, BRASS, x, 0, z); ball(k, 0.17, BRASS, x, 0.97, z); };
  {
    const { x, gap } = DOORS.find((q) => !q.side && q.x > 0), a = x - gap / 2, b = x + gap / 2, J = 0.5;
    wallBox(2 * (a - J), 3.5, 0.7, 0, -D / 2);
    for (const q of [-1, 1]) {
      wallBox(Wd / 2 - b - J, 3.5, 0.7, q * (Wd / 2 + b + J) / 2, -D / 2); post(q * (x - 0.85), -D / 2); post(q * (x + 0.85), -D / 2); rug(2.6, 4.4, q * x, -D / 2 + 1.25);
      for (const e of [a - J / 2, b + J / 2]) { box(k, J, 3.9, 0.9, WALNUT, q * e, 0, -D / 2); box(k, J + 0.16, 0.16, 1.06, BRASS, q * e, 3.9, -D / 2); ball(k, 0.32, "#FFE0A6", q * e, 4.36, -D / 2, 1, { glow: 1.9 }); }
    }
  }
  for (const { x, z, gap } of DOORS.filter((q) => q.side)) {
    const q = Math.sign(x), a = z - gap / 2 - 1, b = z + gap / 2 + 1;
    wallBox(0.7, 2.5, a + D / 2, x, (a - D / 2) / 2); wallBox(0.7, 2.5, D / 2 - b, x, (b + D / 2) / 2); post(x, z - 0.95); post(x, z + 0.95); rug(12, 2.8, x - q * 5.05, z);
    for (const e of [a + 0.5, b - 0.5]) { box(k, 1, 3.1, 1, WALNUT, x, 0, e); box(k, 1.2, 0.16, 1.2, BRASS, x, 3.1, e); ball(k, 0.42, "#FFE0A6", x, 3.7, e, 1, { glow: 1.9 }); }
  }
  for (const q of [-1, 1]) {
    const w = Wd / 2 - 3, x = q * (3 + w / 2);
    box(k, w, 0.4, 0.5, WALNUT, x, 0, D / 2); box(k, w, 1.3, 0.06, "#A9D2DC", x, 0.4, D / 2, { glass: true }); box(k, w, 0.12, 0.4, BRASS, x, 1.7, D / 2);
    for (let i = 0; i <= 6; i++) box(k, 0.1, 1.35, 0.3, BRASS, q * (3 + w * i / 6), 0.4, D / 2);
    box(k, 1, 3.1, 1, WALNUT, q * 3.1, 0, D / 2); box(k, 1.2, 0.16, 1.2, BRASS, q * 3.1, 3.1, D / 2); ball(k, 0.42, "#FFE0A6", q * 3.1, 3.7, D / 2, 1, { glow: 1.9 });
  }
  box(k, 4.2, 0.03, 17.2, BRASS, 0, 0.045, 5.9); box(k, 3.8, 0.03, 17.2, "#A8406A", 0, 0.06, 5.9);
  post(-0.95, D / 2); post(0.95, D / 2);
  slab(g, turn(ngon(3.3, 64), 0, X, F + 8.2), BRASS, 0.05, 0.05); slab(g, turn(ngon(3.08, 64), 0, X, F + 8.2), "#2A1C24", 0.07, 0.05); starShape(g, 2.6, 0.12, PINK, X, F + 8.2, { glow: 1.25 });
  for (const q of [-1, 1]) {
    lantern(g, X + q * 4.9, F + 1.05, 1.7);
    rbox(g, 9.5, 0.9, 1.1, "#3F6B47", X + q * 12, 0, F + 1.05, 0.25); for (const u of [7.4, 16.2]) { cyl(g, 0.7, 0.7, "#D8D2C6", X + q * u, 0, F + 1.05); ball(g, 0.95, "#46764F", X + q * u, 1.5, F + 1.05); }
  }
  const f = at(g, X, Z, 0, SC), W2 = Wd / SC / 2, B2 = -D / SC / 2;
  {
    const B = at(k, 0, -D / 2 + WALL.z), { w, h, y, rx } = WALL, e = out.userData.wall = new Wall(sites), C = Math.cos(rx), S = Math.sin(rx), R = (u, v, w, h, d, c, o) => add(B, UB, c, u, y + v * C + o * S, -v * S + o * C, w, h, d, { rx: -rx });
    R(0, 0, w + 0.5, h + 0.5, 0.3, WALNUT, -0.2); for (const q of [-1, 1]) { R(0, q * (h / 2 + 0.13), w + 0.52, 0.14, 0.2, BRASS, 0); R(q * (w / 2 + 0.13), 0, 0.14, h + 0.4, 0.2, BRASS, 0); box(B, 0.5, y - h / 2, 0.4, WALNUT, q * w * 0.36, 0, -0.1); }
    e.el.position.set(X, y, Z - D / 2 + WALL.z); e.el.rotation.x = -rx; e.el.children[0].position.z = 0.02; out.add(e.el);
  }
  const T = at(f, 0, -0.5);
  rbox(T, 5.4, 0.14, 1.7, "#6B4632", 0, 0.86, 0, 0.05); box(T, 5.5, 0.05, 1.8, BRASS, 0, 0.82, 0); rbox(T, 2.6, 0.02, 1.1, "#A8406A", 0, 1, -0.1, 0.01);
  box(T, 4.9, 0.84, 0.16, WALNUT, 0, 0, 0.62); for (const q of [-1, 1]) box(T, 0.9, 0.84, 1.4, WALNUT, q * 2.05, 0, 0);
  add(T, UC, BRASS, 0, 0.46, 0.72, 0.4, 0.05, 0.4, { rx: Math.PI / 2 }); for (let i = 0; i < 8; i++) { const q = i * TAU / 8 + TAU / 16; add(T, UB, PINK, Math.cos(q) * 0.2, 0.46 + Math.sin(q) * 0.2, 0.77, 0.18, 0.06, 0.03, { rz: q, glow: 1.3 }); }
  for (const [x, ry] of [[-1.75, 0.35], [1.75, -0.35]]) { const m = at(T, x, -0.15, ry); box(m, 0.08, 0.2, 0.08, "#30373F", 0, 1, 0); box(m, 1, 0.62, 0.06, "#14181D", 0, 1.12, 0); }
  cyl(T, 0.05, 0.5, BRASS, 2.45, 1, 0.35); ball(T, 0.24, "#FFE0A6", 2.45, 1.6, 0.35, 0.7, { glow: 1.9 }); ball(T, 0.13, BRASS, -2.35, 1.06, 0.45, 0.8);
  box(T, 0.42, 0.03, 0.55, "#F6F3EA", -0.5, 1.02, 0.3, { ry: 0.2 }); box(T, 0.42, 0.03, 0.55, "#F4A3C0", 0.35, 1.02, 0.35, { ry: -0.15 }); box(T, 0.42, 0.03, 0.55, "#F5A524", 0.95, 1.02, 0.25, { ry: 0.3 });
  const ch = at(f, 0, -2.35); rbox(ch, 1.2, 0.2, 0.9, PINK, 0, 0.5, 0, 0.08); rbox(ch, 1.2, 1.5, 0.22, PINK, 0, 0.6, -0.45, 0.1); cyl(ch, 0.45, 0.08, BRASS, 0, 0, 0); cyl(ch, 0.08, 0.5, BRASS, 0, 0, 0);
  for (const q of [-1, 1]) chair(f, q * 1.5, 1.35, q * 0.25, "#7D4A5E");
  shelf(f, -W2 + 2.3, B2 + 0.65, 3.9, 0, 1.9);
  slab(f, turn(ngon(3, 48), 0, -7.7, 1.7), "#D9A9BB", 0.05, 0.02); slab(f, turn(ngon(2.8, 48), 0, -7.7, 1.7), "#5E3445", 0.06, 0.03);
  sofa(f, -7.7, -0.3, 0, 3.3, "#B85A80"); sofa(f, -9.9, 1.9, Math.PI / 2, 2.4, "#E8DCCB"); sofa(f, -5.5, 1.9, -Math.PI / 2, 2.4, "#E8DCCB"); cyl(f, 0.95, 0.09, "#6B4632", -7.7, 0.48, 1.9); cyl(f, 1, 0.04, BRASS, -7.7, 0.45, 1.9); cyl(f, 0.12, 0.45, BRASS, -7.7, 0, 1.9);
  for (const [u, v] of [[-0.35, 0.2], [0.35, -0.1]]) cyl(f, 0.09, 0.13, "#F2F2EE", -7.7 + u, 0.57, 1.9 + v);
  ["#F06A9B", "#6FC3DF", "#B79CFF", "#34D3B4", "#E8DCCB"].forEach((c, i) => { const q = at(f, W2 - 0.73 - (4 - i) * 0.79, B2 + 0.75, 0, 0.74, 1); rbox(q, 0.98, 1.55, 0.8, "#6B4632", 0, 0, 0, 0.04); box(q, 1, 0.07, 0.84, c, 0, 1.55, 0, { glow: 0.95 }); for (let j = 0; j < 3; j++) { box(q, 0.84, 0.42, 0.04, "#7D5540", 0, 0.1 + j * 0.48, 0.41); box(q, 0.3, 0.06, 0.06, BRASS, 0, 0.3 + j * 0.48, 0.45); }
    if (i === 1 || i === 3) { box(q, 0.8, 0.3, 0.6, "#8A6146", 0, 1.08, 0.66); for (let j = 0; j < 4; j++) box(q, 0.7, 0.2, 0.05, pick(["#F6F3EA", "#F4A3C0", "#E3BC5C"]), 0, 1.24, 0.48 + j * 0.13); } });
  slab(f, turn(ngon(1, 64).map(([x, z]) => [x * 2.3, z * 1.1]), 0, 7.8, 1.9), "#6B4632", 0.76, 0.1); slab(f, turn(ngon(1, 64).map(([x, z]) => [x * 2.37, z * 1.17]), 0, 7.8, 1.9), BRASS, 0.72, 0.05); for (const q of [-1, 1]) cyl(f, 0.16, 0.74, WALNUT, 7.8 + q * 1.2, 0, 1.9);
  for (const [x, z, q] of [[6.6, 0.45, Math.PI], [7.8, 0.35, Math.PI], [9, 0.45, Math.PI], [6.9, 3.35, 0], [8.7, 3.35, 0]]) chair(f, x, z, q, "#7D4A5E");
  for (const [x, z] of [[7.1, 1.7], [8.3, 1.6], [7.9, 2.3]]) box(f, 0.4, 0.02, 0.5, "#F6F3EA", x, 0.87, z, { ry: rnd() });
  for (const [x, z, q] of [[-W2 + 0.9, 5.6, 1.5], [W2 - 0.9, 5.6, 1.5]]) plant(f, x, z, q);
  flat(out, turn(rrect(Wd - 0.4, D - 0.4, 0.2), 0, X, Z), floor("walnut"), 0.056);
  out.userData.solids = footprints(b, g.m);
  b.build(out);
  return out;
}
export const yardOf = (P) => (P.home ? [house.plot(P.home, rrect)] : []);
export const PANES = [0, 1, 2].map(() => new THREE.MeshBasicMaterial({ vertexColors: true }));
const nearHome = (P, x, z, m) => { const h = P.home; return !!h && (x > h.x - house.PLOT.w / 2 - m && x < h.x + 45 + m && Math.abs(z - h.z) < house.PLOT.d / 2 + m || h.paths.some((p) => inside([x, z], band(p, ROAD + 2 * m)))); };
let moving = [];
const ACTOR = lampy(new THREE.MeshLambertMaterial({ vertexColors: true }));
function part(k, x, y, z, how, make) {
  const to = new THREE.Group(), inner = new THREE.Group(), b = new Batch(); k.m.clone().multiply(mat(x, y, z, 1, 1, 1, 0, 0, 0)).decompose(to.position, to.quaternion, to.scale);
  make(root(b)); b.build(inner); for (const e of inner.children) { e.castShadow = e.receiveShadow = false; if (e.material === SOLID) e.material = ACTOR; }
  to.add(inner); how(inner, 0); moving.push({ to, inner, how });
}
const kline = makeKline({ add, at, box, UB, tint, rnd, reseed, clamp, inside, nearest, walked });
const cozy = makeCozy({ add, at, box, cyl, UB, UC, tint, rnd, inside, nearest, walked });
const outer = makeOuter({ add, at, ball, box, rbox, extrude, UB, rnd, inside, walked, tint });
const marks = makeMarks({ add, at, ball, box, cyl, rbox, extrude, part, UB, US, inside, nearest, placed: (r) => roomShape(r), tint, colors: { WALNUT, BRASS, PINK } });
export function toy(kind, color) {
  const b = new Batch(), group = new THREE.Group(), was = moving; let box = null; moving = []; marks.toy(root(b), kind, color); b.build(group); const movers = moving; moving = was;
  for (const q of movers) group.add(q.to);
  group.updateMatrixWorld(true); group.traverse((e) => { if (!e.isMesh) return; e.geometry.computeBoundingBox(); const q = e.geometry.boundingBox.clone().applyMatrix4(e.matrixWorld); box = box ? box.union(q) : q; });
  const size = box.getSize(new THREE.Vector3()), k = 1 / Math.max(size.y, size.x * 1.05), out = new THREE.Group(); group.position.copy(box.getCenter(new THREE.Vector3())).multiplyScalar(-k); group.scale.setScalar(k); out.add(group);
  return { group: out, movers };
}
const facingOf = (p, D) => { const near = (q) => Math.hypot(q[0] - D.x, q[1] - D.z), i = p.reduce((m, q, j) => (near(q) < near(p[m]) ? j : m), 0), a = p.at(i - 1), b = p[(i + 1) % p.length]; return -Math.atan2(b[1] - a[1], b[0] - a[0]); };
export const { quant, quantColors, quantDoors } = makeQuant({ add, at, box, UB, tint, rnd, walked, wall, shade, facingOf, inside, nearest });
const names = new Map();
function gateway(g, x, D, signs, posts = true) {
  const ry = facingOf(x.out, D), k = at(g, D.x, D.z, ry), w = Math.max(D.gap, 5.2) / 2 + 0.45, c = tint(x.color, 0.62, 0.62), H = 4.5;
  if (posts) for (const q of [-1, 1]) { rbox(k, 1, H, 1.1, c, q * w, 0, 0, 0.12); box(k, 1.16, 0.4, 1.26, "#F6F1E6", q * w, 0, 0); }
  rbox(k, w * 2 + 1.7, 1.75, 0.9, c, 0, H, 0, 0.15); box(k, w * 2 + 1.9, 0.16, 1.1, "#F6F1E6", 0, H + 1.75, 0);
  if (!names.has(x.name)) {
    const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 256; const q = cv.getContext("2d");
    q.font = '700 170px "Noto Sans SC", "Noto Sans CJK SC", "Microsoft YaHei", system-ui, sans-serif'; q.textAlign = "center"; q.textBaseline = "middle"; q.fillStyle = "#FFFFFF"; q.fillText(x.name, 512, 134, 980);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; names.set(x.name, new THREE.MeshBasicMaterial({ name: "gate text", map: t, transparent: true, visible: !globalThis.demoOn }));
  }
  for (const s of [0, Math.PI]) { const e = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 1.45), names.get(x.name)); e.position.set(D.x + Math.sin(ry + s) * 0.47, H + 0.88, D.z + Math.cos(ry + s) * 0.47); e.rotation.y = ry + s; signs.push(e); }
}
export const veil = () => { for (const m of names.values()) m.visible = !globalThis.demoOn; };
export const quote = kline.quote;
const spare = () => root(new Batch());
function verge(g, P, edge) {
  const ramp = trackOf(P, edge)?.ramp, out = [], mouth = (x, z, more) => !!ramp?.nigh(x, z, ramp.wide + more), on = (x, z, more) => P.paths.some((p) => !P.home?.paths.includes(p) && inside([x, z], band(p, ROAD + more))) || P.buildings.some((B) => gapTo(B.box, x, z) < 3.6);
  const along = (k, step, put) => { const p = offset(edge, k), L = p.reduce((m, a, i) => { const b = p[(i + 1) % p.length]; return m + Math.hypot(b[0] - a[0], b[1] - a[1]); }, 0), m = Math.round(L / step); for (let i = 0; i < m; i++) put(...walked(p, (i + 0.5) / m * L)); };
  along(1.2, 12, (x, z) => { if (on(x, z, 3) || mouth(x, z, 3) || nearHome(P, x, z, 1.5)) return; lantern(at(g, x, z, 0, 1, LAWN), 0, 0, 3.9); out.push({ x, z, r: 0.34 }); });
  reseed("office trees");
  along(5, 9, (x, z) => { const k = 1.35 + rnd() * 0.35; if (on(x, z, 7)) return; if (mouth(x, z, 4) || nearHome(P, x, z, 3)) return tree(spare(), x, z, k, LAWN); tree(g, x, z, k, LAWN); out.push({ x, z, r: 0.13 * k }); });
  return out;
}
function den({ B, free, clear }, marks) {
  const c = B.island || { x: (B.box[0] + B.box[2]) / 2, z: (B.box[1] + B.box[3]) / 2 }, l = [];
  for (let x = B.box[0]; x <= B.box[2]; x += 1.5) for (let z = B.box[1]; z <= B.box[3]; z += 1.5) if (free(x, z, NOOK) >= 0 && marks.every((q) => Math.hypot(q.x - x, q.z - z) > (q.r || 0) + NOOK + 1.5)) l.push({ d: Math.hypot(x - c.x, z - c.z), x, z, ry: Math.atan2(c.x - x, c.z - z), wide: clear(x, z)[1] - NOOK });
  for (const w of [8, 7, FOUR]) { const q = l.filter((e) => e.wide >= w).sort((m, n) => m.d - n.d)[0]; if (q) return q; }
  return null;
}
export function buildGround(P) {
  const out = new THREE.Group(), b = new Batch(), walls = [], g = root(b), props = [], [x0, z0, x1, z1] = P.core, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, far = 420;
  flat(out, [[cx - far, cz - far], [cx + far, cz - far], [cx + far, cz + far], [cx - far, cz + far]], floor("lawn"), -1.4);
  for (const p of P.paths) slab(g, band(p), "#8F8C82", -1.4, 1.36);
  const edge = P.office && terrace(P.office); if (edge) slab(g, edge, "#8C8A84", -1.4, 1.35);
  const posts = edge ? verge(g, P, edge) : [];
  let nest = null;
  P.market = market.place(P, { inside, nearest, lane: 4 }); const late = [];
  for (const B of P.buildings) {
    reseed(B.name);
    slab(g, B.out, "#8C8A84", -1.4, 1.39); flat(out, B.out, floor("stone"), 0.002);
    if (outer.has(B.name)) { slab(g, offset(B.out, outer.plinth(B.name)), "#8C8A84", -1.4, 1.37); reseed(`${B.name} outer`); outer.screen(g, B.name, B.out, B.gates, B.box); } else walls.push(span(b, () => wall(g, B.out, { h: 2.6, t: 0.8, c: "#F1EEE7", doors: B.gates })));
    for (const x of B.halls) {
      flat(out, x.rug, floor(x.open ? "#8A939B" : tint(x.color, 0.2, 0.47)), 0.014);
      if (x.rug !== x.out) { flat(out, offset(x.rug, -0.22), floor(tint(x.color, 0.24, 0.6)), 0.018); flat(out, offset(x.rug, -0.4), floor(tint(x.color, 0.2, 0.47)), 0.022); }
      for (const q of x.zones || []) {
        const lay = (k, r) => turn(rrect(q[2] - q[0] - k, q[3] - q[1] - k, r), 0, (q[0] + q[2]) / 2, (q[1] + q[3]) / 2);
        flat(out, lay(0, 1.4), floor(tint(x.color, 0.24, 0.6)), 0.02); flat(out, lay(0.36, 1.22), floor(tint(x.color, 0.2, 0.4)), 0.026);
      }
      for (const { box: q } of x.mounts || []) {
        const lay = (k, r) => turn(rrect(q[2] - q[0] - k, q[3] - q[1] - k, r), 0, (q[0] + q[2]) / 2, (q[1] + q[3]) / 2), e = lay(0.5, 1.5), len = e.map((v, i) => { const w = e[(i + 1) % e.length]; return Math.hypot(w[0] - v[0], w[1] - v[1]); }), tot = len.reduce((m, n) => m + n, 0), n = Math.round(tot / 1.9), step = tot / n;
        flat(out, lay(0, 1.7), floor("#4A545C"), 0.02);
        wall(g, e, { h: 0.1, t: 0.24, c: "#F2F5F7", doors: Array.from({ length: n }, (_, i) => ({ s: i * step, gap: step * 0.42 })) });
      }
      if (x.bare) continue;
      if (x.cozy) { reseed(`${B.name} ${x.name} wall`); cozy.screen(g, x.out, x.doors, x.color); continue; }
      if (x.kline) { reseed(`${B.name} ${x.name} kline`); kline.screen(g, x.out, x.doors, x.color, x.name); continue; }
      walls.push(span(b, () => {
        if (x.quant) { reseed(`${B.name} ${x.name} quant`); return quant(g, x.out, { walls: x.quant, doors: x.doors, color: x.color }); }
        wall(g, x.out, { h: 2.3, t: 0.6, c: "#F1EEE7", doors: x.doors });
        wall(g, x.out, { h: 0.12, t: 0.62, c: tint(x.color, 0.56, 0.6), doors: x.doors, y: 2.3 });
      }));
    }
    const thick = (h) => (h.bare ? 0 : h.cozy ? 0.75 : h.kline ? 0.4 : 0.3), seen = new Map();
    const clear = (x, z) => {
      const at = `${x} ${z}`; if (!seen.has(at)) seen.set(at, [nearest(B.out, [x, z]).d - 0.4, ...B.halls.map((h) => (inside([x, z], h.out) ? -1 : nearest(h.out, [x, z]).d - thick(h)))].sort((a, b) => a - b));
      return seen.get(at);
    };
    const free = (x, z, r) => {
      if (!inside([x, z], B.out)) return -1;
      const k = Math.min(...B.gates.map((q) => Math.hypot(q.x - x, q.z - z) - (q.gap > 5 ? 11 : 3)), ...B.halls.filter((h) => !h.open).flatMap((h) => h.doors).map((q) => Math.hypot(q.x - x, q.z - z) - Math.max(3, q.gap / 2 - 1)),
        ...props.map((q) => Math.hypot(q.x - x, q.z - z) - q.r), ...(B.island ? [Math.hypot(B.island.x - x, B.island.z - z) - B.island.r - 10] : []));
      if (k < r) return -1;
      const [a, b] = clear(x, z);
      return b < FOUR + r ? -1 : Math.min(k, a - (r < 1 ? 0.3 : 1)) - r;
    };
    if (B.name === "Studio") nest = { B, free, clear };
    const put = (r, need, make, near, turn) => {
      let best = null;
      for (let x = B.box[0]; x <= B.box[2]; x += 1.5) for (let z = B.box[1]; z <= B.box[3]; z += 1.5) { const f = free(x, z, r); if (f >= need && (!best || (near ? -f : f) > best.f)) best = { f: near ? -f : f, x, z }; }
      if (!best) return; const again = turn !== undefined; turn ??= (rnd() - 0.5) * 0.5;
      if (!again && P.market?.host === B.name && market.within(P.market, best.x, best.z, r + 0.5)) { make(root(new Batch())); props.push({ x: best.x, z: best.z, r, ghost: true }); late.push(() => put(r, need, make, near, turn)); return; }
      make(at(g, best.x, best.z, turn, SC)); props.push({ x: best.x, z: best.z, r });
    };
    reseed(`${B.name} flowers`);
    put(4, 1.4, (k) => {
      cyl(k, 2.9, 0.3, "#D8D2C6", 0, 0, 0); cyl(k, 2.7, 0.34, "#4C7A4E", 0, 0, 0);
      tree(k, -0.7, -0.6, 1.1, 0.3); tree(k, 1, 0.3, 0.9, 0.3); tree(k, -0.5, 1.2, 0.7, 0.3);
    });
    put(3.4, 1, (k) => {
      cyl(k, 2.6, 0.03, "#C98F62", 0, 0, 0); sofa(k, 0, -1.6, 0, 2.6, "#5F8C82"); sofa(k, -1.8, 0.3, 1.5, 2, "#C8794F"); sofa(k, 1.8, 0.3, -1.5, 2, "#C8794F"); cyl(k, 0.7, 0.08, "#E2DACB", 0, 0.4, 0.1); cyl(k, 0.09, 0.4, "#59626B", 0, 0, 0.1);
    });
    put(2, 1, (k) => {
      rbox(k, 2.6, 0.1, 1.45, "#3E7C66", 0, 0.74, 0, 0.02); box(k, 0.03, 0.16, 1.6, "#F2F2EE", 0, 0.84, 0); for (const s of [-1, 1]) for (const t of [-1, 1]) box(k, 0.07, 0.74, 0.07, "#59626B", s * 1.1, 0, t * 0.55);
    });
    for (let i = 0; i < Math.min(9, 2 + B.halls.length); i++) put(0.8, 0.5 + rnd(), (k) => plant(k, 0, 0, 1.4), true);
  }
  reseed("trees");
  const spots = [], trees = [...posts, ...(P.track ? solids(P.track) : [])];
  for (let i = 0; i < 900 && spots.length < 34; i++) {
    const x = x0 - 24 + rnd() * (x1 - x0 + 48), z = z0 - 20 + rnd() * (z1 - z0 + 40);
    if (P.office && Math.abs(x - P.office.x) < YARD.w / 2 + 9 && Math.abs(z - P.office.z - YARD.z) < YARD.d / 2 + 9 || P.buildings.some((B) => gapTo(B.box, x, z) < 6) || spots.some((s) => Math.hypot(s[0] - x, s[1] - z) < 7)) continue;
    if (P.paths.filter((p) => !P.home?.paths.includes(p)).some(([a, c]) => [0, 0.25, 0.5, 0.75, 1].some((t) => Math.hypot(a[0] + (c[0] - a[0]) * t - x, a[1] + (c[1] - a[1]) * t - z) < ROAD / 2 + 3.5))) continue;
    const k = 1.2 + rnd() * 0.8; spots.push([x, z]); if (nearHome(P, x, z, 5) || P.track && !clear(P.track, x, z)) { tree(spare(), x, z, k, LAWN); continue; }
    trees.push({ x, z, r: 0.13 * k }); tree(g, x, z, k, LAWN);
  }
  const swap = (ok, ...l) => { const rest = props.filter(ok); props.length = 0; props.push(...rest, ...l); };
  if (P.market) swap((q) => !q.ghost, { ...P.market, r: market.RX + 1.5, party: true });
  moving = []; const found = marks(g, P, props), nook = nest && den(nest, found);
  if (nook) { makeNook({ add, at, ball, box, cyl, rbox, slab, ngon, UB, UC, BALL })(g, nook.x, nook.z, nook.ry); props.push(...nookSolids(nook)); }
  const own = props.length; props.push(...found.filter((q) => q.r)); for (const f of late) f(); props.splice(own, found.filter((q) => q.r).length);
  if (P.market) swap((q) => !q.party, ...market.solids(P.market));
  b.build(out);
  const lits = [new Batch(), new Batch(), new Batch()], yard = [];
  if (P.home) {
    const hb = new Batch(), k = new THREE.Group(); reseed("marcel home"); yard.push(...house.makeHouse({ add, at, ball, box, cyl, rbox, slab, rrect, tree, lantern, rnd, pick, UB, UC, LAWN })(root(hb), P.home.x, P.home.z, lits)); hb.build(k); house.brighten(k, P.home); out.add(...k.children);
    lits.forEach((q, i) => { const e = new THREE.Group(); q.build(e); for (const c of [...e.children]) { c.material = PANES[i]; c.castShadow = c.receiveShadow = false; c.userData.solid = false; out.add(c); } });
  }
  const b2 = new Batch(), g2 = root(b2), signs = [], heads = [];
  for (const B of P.buildings) {
    if (!outer.has(B.name)) facing(g2, B.out, { t: 0.8, doors: B.gates, levels: [[3.5, "#F1EEE7", 0]] });
    for (const x of B.halls) if (x.kline) heads.push(...kline.heads(g2, x, `${B.name}\n${x.name}`, signs)); else if (x.cozy) for (const d of x.doors) gateway(g2, x, d, signs, false); else if (!x.bare) { if (x.quant) { reseed(`${B.name} ${x.name} quant`); quant(g2, x.out, { walls: x.quant, doors: x.doors, color: x.color, big: true, signs }); } else facing(g2, x.out, { t: 0.6, doors: x.doors, levels: [[0.7, tint(x.color, 0.6, 0.66), 0.02], [2.9, tint(x.color, 0.62, 0.8), 0], [3.32, "#F6F1E6", 0.04]] }); for (const d of x.doors) gateway(g2, x, d, signs); }
  }
  const tops = topsOf(b2, out); if (signs.length) tops.add(...signs); instead(out, tops, walls);
  const movers = new THREE.Group(), l = moving; if (l.length) movers.add(...l.map((q) => q.to)); movers.userData.move = (t) => { for (const q of l) q.how(q.inner, t); kline.roll(t); }; movers.userData.heads = heads;
  return { group: out, tops, movers, nook, marks: found, props: [...props, ...found.filter((q) => q.r), ...yard], trees };
}
const SKY = new THREE.ShaderMaterial({ side: THREE.DoubleSide, depthWrite: false, uniforms: HUE,
  vertexShader: "varying vec3 q;void main(){q=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader: `varying vec3 q;uniform vec3 top, mid, low;uniform float star, phase;
float rand(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
void main(){vec3 d=normalize(q);float h=clamp(d.y,0.,1.);vec3 c=mix(mix(low,mid,smoothstep(0.,.22,h)),top,smoothstep(.15,.85,h));
if(star>0.){vec3 g=d*95.,i=floor(g);float r=rand(i);if(r>.972){vec3 o=(vec3(rand(i+1.),rand(i+2.),rand(i+3.))-.5)*.5;float s=length(g-i-.5-o);c+=star*smoothstep(.02,.2,h)*(.25+1.1*rand(i+4.))*smoothstep(.17,.03,s)*mix(vec3(.75,.85,1.),vec3(1.,.9,.75),rand(i+5.));}
vec3 m=normalize(vec3(-.4,.4,-1.)),x=normalize(cross(vec3(0.,1.,0.),m)),y=cross(m,x);vec2 p=vec2(dot(d,x),dot(d,y))/.03;float l=length(p),f=dot(d,m);
if(f>0.){float z=sqrt(max(0.,1.-l*l)),a=phase*6.2831853;vec3 n=vec3(p,z),s=vec3(-sin(a),0.,-cos(a));float on=smoothstep(-.06,.12,dot(n,s)),sea=.86+.14*sin(p.x*5.+sin(p.y*4.)*1.5);
c=mix(c,mix(c*1.3,vec3(1.5,1.42,1.2)*sea,on),star*(1.-smoothstep(.96,1.02,l)));c+=star*vec3(.20,.26,.38)*exp(-max(0.,l-1.)*.55)*step(1.,l)*.8;}}
gl_FragColor=vec4(c,1.);}` });
const FAR = { rock: "#8FA3B8", snow: "#F7FAFC", hill: "#7F9C86", near: "#5F8163", sand: "#E2CFA0", sea: "#3E86A8" }; for (const k in FAR) { FAR[k] = new THREE.MeshBasicMaterial({ color: FAR[k], side: THREE.DoubleSide }); FAR[k].userData.c = FAR[k].color.clone(); }
export const tintFar = ([r, g, b]) => { for (const m of Object.values(FAR)) { const c = m.userData.c; m.color.setRGB(c.r * r, c.g * g, c.b * b); } };
export function buildSky(P) {
  const out = new THREE.Group(), { x: cx, z: cz, far: more, hill: foot, shore } = world(P), sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 24), SKY);
  out.position.set(cx, 0, cz); sky.renderOrder = -9; out.add(sky);
  const ring = (r, top, m, n, low = () => -2) => {
    const pos = [], idx = [];
    for (let i = 0; i <= n; i++) { const a = i / n * TAU, x = Math.cos(a) * (r + more), z = Math.sin(a) * (r + more), y = low(a); pos.push(x, y, z, x, Math.max(y, top(a)), z); if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(idx), 1)); out.add(new THREE.Mesh(g, m));
  };
  const saw = (x) => Math.abs(((x % 1) + 1) % 1 - 0.5) * 2, south = (a) => Math.max(0, Math.sin(a));
  const peak = (a) => -2 + Math.max(0, -Math.sin(a)) ** 0.9 * (52 + 46 * saw(a * 1.55 + 0.3) + 20 * saw(a * 4.3) + 7 * saw(a * 12.7) + 3 * saw(a * 31));
  ring(410, peak, FAR.rock, 900); ring(409, peak, FAR.snow, 900, (a) => Math.min(peak(a), 66 + 9 * saw(a * 21) + 5 * saw(a * 47)));
  const hill = (base, high, ph) => (a) => (base + high * (0.5 + 0.3 * Math.sin(a * 5 + ph) + 0.2 * Math.sin(a * 11 + ph * 2))) * (1 - Math.min(1, south(a) * 2.2)) - 2 * Math.min(1, south(a) * 3);
  ring(330, hill(9, 18, 3), FAR.hill, 240); ring(foot - more, hill(3, 9, 5), FAR.near, 240);
  const lay = (d, m, y, z) => { const e = new THREE.Mesh(new THREE.PlaneGeometry(2400, d), m); e.rotation.x = -Math.PI / 2; e.position.set(0, y, z); out.add(e); };
  lay(16, FAR.sand, -1.3, shore - 6); lay(1200, FAR.sea, -1.25, shore + 600);
  return out;
}
let dim = null;
export function outdoors(ground, on) {
  const t = floor("lawn").map, to = on ? floor("meadow").map.image : dim;
  dim ||= t.image;
  if (!to || t.image === to) return;
  t.image = to; t.needsUpdate = true;
}
const CONE = new THREE.CylinderGeometry(0.12, 1, 1, 12), RB = new RoundedBoxGeometry(1, 1, 1, 2, 0.25), BALL = new THREE.SphereGeometry(1, 8, 6), BODY = 1.61;
const ARC = (() => {
  const g = new THREE.BufferGeometry(), pos = [], nor = [], idx = [], N = 10, K = 5, T = 0.22;
  for (let i = 0; i <= N; i++) for (let j = 0; j < K; j++) {
    const a = i / N * Math.PI, b = j / K * TAU, c = Math.cos(b), s = Math.sin(b);
    pos.push((1 + T * c) * Math.cos(a), (1 + T * c) * Math.sin(a), T * s); nor.push(c * Math.cos(a), c * Math.sin(a), s);
    if (i < N) { const p = i * K + j, q = i * K + (j + 1) % K; idx.push(p, p + K, q, q, p + K, q + K); }
  }
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(nor), 3)); g.setIndex(idx);
  return g;
})();
const joint = (to, x, y, z) => { const j = new THREE.Object3D(); j.position.set(x, y, z); to?.add(j); return j; };
const SKIN = ["#F3D3B6", "#EBC3A0", "#D9A982", "#B57F56", "#835638"], HAIRS = ["#1E1E22", "#2B211C", "#4A3426", "#7A4E2C", "#A9713A", "#D9B36C", "#A8442A", "#A7A9AC"];
const HATS = ["#F1E9DA", "#4B3F72", "#8C4A5E", "#33404E", "#B79A6A", "#D98FB0"], PANTS = ["#39424E", "#4A4038", "#2C3A55", "#5A5F66"];
const CAP = (c) => [["ball", c, 0, 0.15, -0.045, 0.25, 0.22, 0.25]];
const HAIR = {
  short: CAP,
  fringe: (c) => [["ball", c, 0, 0.15, -0.04, 0.262, 0.225, 0.262], ["ball", c, 0.04, 0.235, 0.1, 0.2, 0.09, 0.15, 0, -0.18]],
  long: (c) => [...CAP(c), ["box", c, 0, -0.08, -0.14, 0.47, 0.56, 0.2], ["ball", c, -0.05, 0.245, 0.09, 0.19, 0.09, 0.14, 0, 0.16]],
  tail: (c) => [...CAP(c), ["ball", c, 0, 0.2, -0.32, 0.1, 0.1, 0.1], ["ball", c, 0, 0, -0.38, 0.085, 0.22, 0.085, 0.2]],
  bun: (c) => [...CAP(c), ["ball", c, 0, 0.41, -0.1, 0.135, 0.12, 0.135]],
  curly: (c) => [["ball", c, 0, 0.17, -0.05, 0.25, 0.22, 0.24], ...[[-0.19, 0.24, 0.05], [0.19, 0.24, 0.05], [0, 0.33, 0.06], [-0.2, 0.1, -0.13], [0.2, 0.1, -0.13], [0, 0.3, -0.18]].map(([x, y, z]) => ["ball", c, x, y, z, 0.135, 0.13, 0.135])],
  quiff: (c) => [...CAP(c), ["ball", c, 0.02, 0.35, 0.08, 0.17, 0.12, 0.19, -0.35]],
  bald: (c) => [["ball", c, 0, 0.04, -0.05, 0.246, 0.13, 0.215]],
};
const HAT = {
  cap: (c) => [["ball", c, 0, 0.2, -0.02, 0.262, 0.19, 0.262], ["box", c, 0, 0.2, 0.26, 0.36, 0.045, 0.26, 0.12], ["ball", "#F1EEE7", 0, 0.385, -0.02, 0.035, 0.025, 0.035]],
  beanie: (c) => [["ball", c, 0, 0.21, -0.03, 0.262, 0.23, 0.262], ["ball", shade(c, -0.08), 0, 0.17, -0.02, 0.272, 0.07, 0.272], ["ball", "#F1EEE7", 0, 0.46, -0.03, 0.075, 0.075, 0.075]],
};
const FACE = {
  glasses: () => [-1, 1].flatMap((k) => [0, Math.PI].map((r) => ["arc", "#23272C", k * 0.09, 0.09, 0.245, 0.07, 0.07, 0.07, 0, r])),
  beard: (c) => [["ball", c, 0, -0.045, 0.085, 0.185, 0.12, 0.155]],
  phones: (c) => [["arc", c, 0, 0.1, -0.02, 0.29, 0.31, 0.22], ["ball", c, -0.27, 0.07, -0.02, 0.06, 0.1, 0.1], ["ball", c, 0.27, 0.07, -0.02, 0.06, 0.1, 0.1]],
};
export function looks(id) {
  const die = (k, a) => a[hash(k + id) % a.length], hair = die("hair", HAIRS), hat = die("hat", ["", "", "", "", "", "cap", "beanie"]), wear = die("wear", ["", "", "", "glasses", "glasses", "beard", "phones"]);
  let style = die("style", Object.keys(HAIR)); if (hat && !["long", "bald"].includes(style)) style = "short";
  if (wear === "beard" && ["long", "tail", "bun"].includes(style)) style = "quiff";
  return { skin: die("skin", SKIN), hair, style, hat, wear: hat && wear === "phones" ? "" : wear, tone: die("tone", HATS), pants: die("pants", PANTS) };
}
const BLEND = 0.5;
export const SEAT = { edge: 0.36, top: 0.65, keys: 0.565, screen: 0.81, back: -0.1 };
const DOWN = new THREE.Vector3(0, -1, 0), UPPER = 0.23, FORE = 0.27;
const soft = (k) => k * k * (3 - 2 * k);
export const MORE = {}, SKINS = {};
const GREY = "#8F8D8B", SIDE = "#5C5856", BEARD = "#2A2523", SKIN_C = "#E2B492", WOOL = "#EDE3CE", WOOL_D = "#D8CCB3";
const CHIEF = { skin: SKIN_C, hair: GREY, brow: "#2E2826", hat: "", wear: "", tone: "#33404E", pants: "#1D2E3F",
  style: () => [["ball", SIDE, 0, 0.12, -0.045, 0.246, 0.19, 0.238], ["ball", GREY, 0, 0.235, -0.03, 0.225, 0.125, 0.222], ["ball", GREY, -0.07, 0.31, 0.085, 0.13, 0.08, 0.12, -0.45, 0.12], ["ball", "#A3A19E", 0.055, 0.32, 0.09, 0.14, 0.08, 0.115, -0.45, -0.14], ["ball", "#A3A19E", -0.02, 0.335, -0.02, 0.15, 0.06, 0.14], ["box", SIDE, -0.222, 0.075, 0.05, 0.035, 0.17, 0.09], ["box", SIDE, 0.222, 0.075, 0.05, 0.035, 0.17, 0.09]] };
function dressChief({ part, hip, head, arms, elbows, legs, cloth }) {
  for (const q of cloth) q.color.set(WOOL); cloth[0].m = mat(0, 0.3, 0.005, 0.67, 0.7, 0.45, 0, 0, 0);
  for (const k of [-1, 1]) part(hip, 0, ["ball", WOOL, k * 0.31, 0.55, 0, 0.13, 0.115, 0.135]);
  part(hip, 0, ["box", WOOL_D, 0, -0.015, 0.005, 0.68, 0.085, 0.46]);
  part(hip, 0, ["ball", "#FBFAF6", 0, 0.6, 0.12, 0.12, 0.1, 0.1]);
  for (const k of [-1, 1]) { part(hip, 0, ["box", "#8B857C", k * 0.095, 0.625, 0.135, 0.075, 0.17, 0.15, -0.1, k * -0.45]); part(hip, 0, ["box", WOOL, k * 0.135, 0.625, 0.115, 0.085, 0.18, 0.2, -0.1, k * -0.45]); }
  part(hip, 0, ["box", WOOL, 0, 0.64, -0.07, 0.36, 0.15, 0.2]);
  part(hip, 0, ["cube", "#6E6A66", 0, 0.44, 0.231, 0.016, 0.17, 0.008]); part(hip, 1, ["cube", "#3A3836", 0, 0.5, 0.238, 0.03, 0.05, 0.01]);
  arms.forEach((j, i) => { part(j, 0, ["box", WOOL, 0, -0.09, 0, 0.185, 0.34, 0.185]); part(elbows[i], 0, ["box", WOOL, 0, -0.08, 0, 0.165, 0.27, 0.165]); part(elbows[i], 0, ["box", WOOL_D, 0, -0.205, 0, 0.16, 0.06, 0.16]); });
  for (const k of [-1, 1]) { part(head, 0, ["ball", SKIN_C, k * 0.23, 0.06, 0, 0.036, 0.06, 0.045]); part(head, 0, ["ball", BEARD, k * 0.165, -0.03, 0.085, 0.066, 0.115, 0.115]); part(head, 0, ["ball", BEARD, k * 0.05, 0.022, 0.222, 0.062, 0.021, 0.03, 0, k * -0.28]); }
  part(head, 0, ["ball", BEARD, 0, -0.11, 0.08, 0.188, 0.135, 0.162]); part(head, 0, ["ball", "#3D3734", 0, -0.15, 0.15, 0.1, 0.085, 0.085]);
  part(head, 1, ["ball", "#D7A583", 0, 0.052, 0.243, 0.034, 0.036, 0.034]);
  for (const k of [-1, 1]) part(hip, 1, ["cube", "#C9CED3", k * 0.035, -0.09, 0.115, 0.012, 0.11, 0.012, 0, k * 0.12]);
  for (const j of legs) { part(j, 0, ["box", "#1D2E3F", 0, -0.24, 0, 0.235, 0.56, 0.235]); part(j, 0, ["box", "#17191C", 0, -0.57, 0.045, 0.225, 0.11, 0.33]); part(j, 0, ["box", "#EFEBE2", 0, -0.62, 0.045, 0.235, 0.04, 0.345]); }
}
export function makePerson(name, state, sec, id = name, own = null) {
  const n = hash(id), boss = own === "boss", L = boss ? CHIEF : own || (sec ? { skin: SKIN[1], hair: "#3A2A33", style: "short", hat: "", wear: "", pants: PANTS[0] } : looks(id)), parts = [];
  const g = joint(null, 0, 0, 0), hip = joint(g, 0, 0.62, 0), head = joint(hip, 0, 0.8, 0), arms = [-1, 1].map((k) => joint(hip, k * 0.36, 0.58, 0)), elbows = arms.map((j) => joint(j, 0, -0.23, 0)), legs = [-1, 1].map((k) => joint(hip, k * 0.15, 0.02, 0));
  const part = (to, fine, [mesh, color, x, y, z, sx, sy, sz, rx = 0, rz = 0]) => { const q = { mesh, to, fine, color: new THREE.Color(color), m: mat(x, y, z, sx, sy, sz, rx, 0, rz) }; parts.push(q); return q; };
  const cloth = [part(hip, 0, ["box", "#fff", 0, 0.3, 0, 0.58, 0.68, 0.38])];
  part(head, 0, ["ball", L.skin, 0, 0.08, 0.02, 0.23, 0.23, 0.23]);
  for (const q of (HAIR[L.style] || L.style)(L.hair)) if (!L.hat || q[3] < 0.2) part(head, 0, q);
  if (L.hat) for (const q of HAT[L.hat](L.tone)) part(head, 0, q);
  if (L.wear) for (const q of FACE[L.wear](L.wear === "beard" ? L.hair : L.tone)) part(head, L.wear === "glasses", q);
  for (const i of [0, 1]) {
    cloth.push(part(arms[i], 0, ["box", "#fff", 0, -0.1, 0, 0.155, 0.32, 0.155]), part(elbows[i], 0, ["box", "#fff", 0, -0.1, 0, 0.14, 0.3, 0.14]));
    part(elbows[i], 0, ["ball", L.skin, 0, -0.27, 0, 0.085, 0.085, 0.085]);
    part(legs[i], 0, ["box", L.pants, 0, -0.29, 0, 0.2, 0.62, 0.2]);
  }
  const INK = "#1E1E22", two = (f) => [-1, 1].map((k) => part(head, 1, f(k))), eyes = { open: two((k) => ["ball", INK, k * 0.085, 0.09, 0.235, 0.028, 0.04, 0.02]), shut: two((k) => ["arc", INK, k * 0.09, 0.095, 0.243, 0.042, 0.026, 0.06, 0, Math.PI]), happy: two((k) => ["arc", INK, k * 0.09, 0.075, 0.243, 0.042, 0.042, 0.06]) };
  const mouths = { flat: [part(head, 1, ["box", "#7A3B35", 0, -0.012, 0.236, 0.075, 0.022, 0.02])], smile: [part(head, 1, ["arc", "#7A3B35", 0, 0.01, 0.238, 0.062, 0.045, 0.07, 0, Math.PI])], sad: [part(head, 1, ["arc", "#7A3B35", 0, -0.05, 0.228, 0.055, 0.04, 0.07])],
    talk: [part(head, 1, ["ball", "#5E2420", 0, -0.03, 0.222, 0.045, 0.045, 0.02])], grin: [part(head, 1, ["ball", "#5E2420", 0, -0.025, 0.222, 0.075, 0.048, 0.02]), part(head, 1, ["ball", "#FFFFFF", 0, -0.004, 0.232, 0.055, 0.016, 0.014])] };
  const brows = two((k) => ["box", L.brow || shade(L.hair, L.hair === INK ? 0 : -0.08), k * 0.088, 0.165, 0.212, 0.085, 0.026, 0.024]), BROW = Object.fromEntries([["calm", 0.165, 0], ["up", 0.19, -0.12], ["worry", 0.168, -0.45], ["mad", 0.155, 0.3]].map(([k, y, r]) => [k, [-1, 1].map((s) => mat(s * 0.088, y, 0.212, 0.085, 0.026, 0.024, 0, 0, s * r))]));
  const mail = joint(hip, 0, 0.42, 0.44); mail.rotation.x = -0.5;
  const letter = [part(mail, 0, ["cube", "#FFFFFF", 0, 0, 0, 0.62, 0.42, 0.04]), part(mail, 0, ["cube", "#F06A9B", 0, 0.03, 0.03, 0.14, 0.14, 0.02])];
  const lap = joint(g, 0, 0.27, 0.5), laptop = [part(lap, 0, ["cube", "#C9CED3", 0, 0, 0, 0.5, 0.04, 0.34]), part(lap, 0, ["cube", "#3A444E", 0, 0.17, 0.2, 0.5, 0.34, 0.03, 0.3])];
  const pad = joint(hip, 0, 0.36, 0.42); pad.rotation.x = -0.9;
  const board = [part(pad, 0, ["cube", "#7A573E", 0, 0, 0, 0.42, 0.54, 0.03]), part(pad, 0, ["cube", "#F6F3EA", 0, -0.02, 0.02, 0.35, 0.45, 0.02]), part(pad, 0, ["cube", "#C9CED3", 0, 0.25, 0.03, 0.16, 0.06, 0.04])];
  const mug = [part(elbows[1], 0, ["box", "#FBF7F2", 0, -0.33, 0.07, 0.17, 0.17, 0.2]), part(elbows[1], 0, ["cube", "#6B4226", 0, -0.33, 0.172, 0.12, 0.12, 0.01])];
  const puck = joint(g, 0.32, SEAT.top, SEAT.keys), pen = [part(elbows[1], 1, ["cube", "#F2B84B", 0.02, -0.34, 0.06, 0.02, 0.16, 0.02, 0.5])], mouse = [part(puck, 1, ["box", "#2B3138", 0, 0.02, 0, 0.07, 0.045, 0.11])];
  if (sec) { part(hip, 0, ["cube", "#FBF7F2", 0, 0.52, 0.185, 0.2, 0.2, 0.03, 0, 0.785]); part(hip, 0, ["cube", "#2B333C", 0, 0.41, 0.2, 0.07, 0.2, 0.02]); }
  if (boss) dressChief({ part, hip, head, arms, elbows, legs, cloth });
  const zz = joint(g, 0, 0, 0), snore = [["cube", "#FFFFFF", 0, 0.13, 0, 0.26, 0.055, 0.03], ["cube", "#FFFFFF", 0, 0, 0, 0.32, 0.055, 0.03, 0, 0.8], ["cube", "#FFFFFF", 0, -0.13, 0, 0.26, 0.055, 0.03]].map((q) => part(zz, 0, q));
  const cell = joint(g, 0, 0, 0), slab = [part(cell, 0, ["box", "#23282E", 0, 0, 0, 0.17, 0.31, 0.035]), part(cell, 0, ["cube", "#BFE3FF", 0, 0, 0.019, 0.14, 0.26, 0.006])];
  const posts = ["#F06A9B", "#F2CC55", "#5FD3B0"].map((c) => part(cell, 0, ["cube", c, 0, 0, 0, 0.1, 0.1, 0.01]));
  const ear = joint(head, 0.27, 0.03, 0.05); ear.rotation.set(0.25, 0, 0.12); const phone = [part(ear, 0, ["box", "#23282E", 0, 0, 0, 0.05, 0.3, 0.14])];
  const play = joint(g, 0, 0, 0), pad2 = [part(play, 0, ["box", L.tone, 0, 0, 0, 0.42, 0.19, 0.05]), part(play, 0, ["cube", "#CFF5C9", 0, 0, 0.026, 0.2, 0.13, 0.006]), part(play, 1, ["ball", "#23282E", -0.15, 0.02, 0.028, 0.028, 0.028, 0.012]), part(play, 1, ["ball", "#F25F5C", 0.15, 0.02, 0.028, 0.028, 0.028, 0.012])];
  const cup = joint(g, 0, 0, 0), brew = [part(cup, 0, ["box", L.tone, 0, 0, 0, 0.18, 0.18, 0.18]), part(cup, 0, ["cube", "#6B4226", 0, 0.088, 0, 0.12, 0.012, 0.12])], fumes = [0, 1, 2].map(() => part(cup, 0, ["ball", "#FFFFFF", 0, 0, 0, 0.03, 0.03, 0.03]));
  const bag = joint(g, 0, 0, 0), chips = [part(bag, 0, ["box", "#E8894A", 0, 0, 0, 0.23, 0.28, 0.13]), part(bag, 0, ["cube", "#FFF3D6", 0, -0.01, 0.066, 0.15, 0.11, 0.006]), part(bag, 0, ["cube", "#C96F33", 0, 0.142, 0, 0.19, 0.008, 0.08])], chip = [part(elbows[1], 0, ["cube", "#F2CC55", 0, -0.36, 0.03, 0.08, 0.08, 0.02, 0.5, 0.5])];
  const bub = joint(g, 0, 0, 0), says = [part(bub, 0, ["box", "#FFFFFF", 0, 0, 0, 0.52, 0.32, 0.06]), part(bub, 0, ["cube", "#FFFFFF", -0.08, -0.16, 0, 0.09, 0.09, 0.04, 0, 0.785])], dots = [-1, 0, 1].map((k) => part(bub, 0, ["ball", "#4A555F", k * 0.13, 0, 0.035, 0.038, 0.038, 0.02]));
  const shadow = part(g, 0, ["shade", "#000", 0, 0.05, 0, 0.44, 0.01, 0.44]), show = (list, on) => { for (const q of list) q.off = !on; };
  const tears = [0, 1, 2, 3, 4, 5].map(() => part(head, 0, ["ball", "#8FD3FF", 0, 0, 0, 0.04, 0.055, 0.04])), daze = [0, 1, 2].map(() => part(head, 0, ["cube", "#FFD84D", 0, 0, 0, 0.09, 0.09, 0.03])), yell = [part(head, 1, ["ball", "#5E2420", 0, -0.03, 0.235, 0.08, 0.08, 0.03]), part(head, 1, ["ball", "#F08A8A", 0, -0.065, 0.252, 0.045, 0.026, 0.016])];
  const heat = [0, 1, 2].map(() => part(hip, 0, ["ball", "#FFFFFF", 0, 0, 0, 0.05, 0.05, 0.05]));
  hip.rotation.order = "YXZ";
  const turns = [hip, head, ...arms, ...elbows, ...legs], was = turns.map(() => new THREE.Quaternion()), at0 = [hip, head].map(() => new THREE.Vector3()), s = Math.sin;
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), Q = new THREE.Quaternion();
  const face = (eye, mouth, brow, t) => {
    if (eye === "open" && (t * 0.29 + n % 7) % 1 < 0.035) eye = "shut";
    for (const k in eyes) show(eyes[k], k === eye); for (const k in mouths) show(mouths[k], k === mouth); brows.forEach((q, i) => { q.m = BROW[brow][i]; });
  };
  const held = [];
  const reset = () => { for (const j of turns) j.rotation.set(0, 0, 0); pad.rotation.set(-0.9, 0, 0); pad.position.set(0, 0.36, 0.42); hip.position.set(0, 0.62, 0); head.position.set(0, 0.8, 0); for (const l of [held, letter, laptop, snore, board, mug, mouse, pen, slab, posts, phone, pad2, brew, fumes, chips, chip, says, dots, tears, daze, yell, heat]) show(l, false); shadow.off = false; };
  const sit = (chair) => { hip.position.set(0, chair ? 0.48 : 0.16, chair ? 0.09 : 0); for (const j of legs) j.rotation.x = -1.5; shadow.off = chair; };
  const arm = (i, x, z = 0, ex = 0, ez = 0) => { const k = i ? 1 : -1; arms[i].rotation.set(x, 0, k * z); elbows[i].rotation.set(ex, 0, k * ez); };
  const reach = (i, x, y, z, out = 0.6) => {
    const k = i ? 1 : -1; Q.copy(hip.quaternion).invert();
    A.set(k * x, y, z).sub(hip.position).applyQuaternion(Q).sub(arms[i].position);
    const d = clamp(A.length(), 0.12, UPPER + FORE - 0.005), c = (UPPER * UPPER + d * d - FORE * FORE) / (2 * UPPER * d);
    A.normalize(); B.set(k * out, -1, -0.35).addScaledVector(A, -B.dot(A)).normalize();
    C.copy(A).multiplyScalar(c).addScaledVector(B, Math.sqrt(Math.max(0, 1 - c * c)));
    arms[i].quaternion.setFromUnitVectors(DOWN, C);
    A.multiplyScalar(d).addScaledVector(C, -UPPER).normalize().applyQuaternion(Q.copy(arms[i].quaternion).invert()); elbows[i].quaternion.setFromUnitVectors(DOWN, A);
  };
  const plant = () => { Q.copy(hip.quaternion).invert(); for (const j of legs) j.quaternion.premultiply(Q); };
  const lean = (x, y = 0, z = 0) => hip.rotation.set(x, y, z);
  const turn = (t, every, list) => list[(Math.floor(t / every) * 7 + n) % list.length];
  const begin = (key, t, still) => {
    if (key === me.key) return;
    if (me.key && !still) { turns.forEach((j, i) => was[i].copy(j.quaternion)); at0[0].copy(hip.position); at0[1].copy(head.position); me.from = t; } else me.from = -9;
    me.key = key;
  };
  const blend = (t) => {
    const k = (t - me.from) / BLEND;
    if (k >= 1 || k < 0) return;
    const e = soft(k);
    turns.forEach((j, i) => { Q.copy(j.quaternion); j.quaternion.copy(was[i]).slerp(Q, e); });
    [hip, head].forEach((j, i) => { A.copy(j.position); j.position.copy(at0[i]).lerp(A, e); });
  };
  const desk = (chair, x, y, z) => { show(laptop, !chair); lean(chair ? x : x + 0.12, y, z); };
  const key = (i, chair, x, up, z) => reach(i, x, (chair ? SEAT.top + 0.11 : 0.375) + up, (chair ? SEAT.keys : 0.42) + z);
  const chin = (i, t) => { A.set((i ? 1 : -1) * 0.09, -0.16, 0.2 + 0.012 * s(t * 2.2)).applyQuaternion(head.quaternion).add(head.position).applyQuaternion(hip.quaternion).add(hip.position); reach(i, (i ? 1 : -1) * A.x, A.y, A.z, 0.5); };
  const drink = (k, chair) => { const y = chair ? SEAT.top + 0.2 : 0.55; reach(1, 0.34 - 0.24 * k, y + (hip.position.y + 0.72 - y) * k, hip.position.z + 0.42 - 0.02 * k, 0.8); };
  const back = L.style === "long" || L.style === "tail";
  const zzz = (t, chair, k) => { const c = (t % 3.6) / 3.6, a = s(c * Math.PI) * 1.1; show(snore, a > 0.05); zz.position.set(k * (0.5 + 0.12 * s(c * 6)), (chair ? 1.2 : 0.9) + c * 0.9, 0.2); toYou(zz); zz.scale.setScalar(Math.max(0.01, a)); };
  const toYou = (j) => { j.rotation.order = "YXZ"; j.rotation.set(-0.9 * (1 - me.eye), me.to - g.rotation.y, 0); };
  const atHead = (i, x, y, z) => { A.set((i ? 1 : -1) * x, y, z).applyQuaternion(head.quaternion).add(head.position).applyQuaternion(hip.quaternion).add(hip.position); reach(i, (i ? 1 : -1) * A.x, A.y, A.z, 0.7); };
  const LAUGH = (t, every, long) => { const c = (t % every) / long; return c < 1 ? s(c * Math.PI) : 0; };
  const settle = (chair) => { if (chair) hip.position.z = 0.135; if (back) head.position.z = 0.07; };
  const DO = {
    scroll(t, chair) {
      const ha = LAUGH(t, 7.3, 1.9), c = (t * 0.55) % 1, up = soft(clamp(c / 0.35, 0, 1)); settle(chair);
      lean(-0.02 - 0.03 * ha, 0.08, -0.06 + 0.02 * s(t * 0.7)); hip.position.y += 0.012 * Math.abs(s(t * 13)) * ha;
      const y = hip.position.y + 0.74 + 0.012 * s(t * 1.3), z = hip.position.z + 0.27; show(slab, true); show(posts, true); cell.position.set(0.45, y, z); cell.rotation.order = "YXZ"; cell.rotation.set(-0.3, -2.25, 0.06);
      posts.forEach((q, i) => { const v = ((i / 3 + up / 3) % 1 - 0.5) * 0.25; q.m = mat(0, v, 0.024, 0.12, Math.min(0.06, (0.13 - Math.abs(v)) * 1.6), 0.004, 0, 0, 0); });
      reach(1, 0.46, y - 0.13, z - 0.01, 0.9); if (chair) reach(0, 0.2, SEAT.top + 0.09, 0.47); else arm(0, -0.45, 0.1, -0.7);
      head.rotation.set(0.1 - 0.14 * ha, 0.78, 0.05); face(ha > 0.2 ? "happy" : "open", ha > 0.2 ? "grin" : "flat", ha > 0.2 ? "up" : "calm", t);
    },
    game(t, chair) {
      const w = s(t * 1.3) + 0.5 * s(t * 2.9), win = LAUGH(t, 9.1, 1.6); show(pad2, true); settle(chair); lean(0.12 - 0.14 * win, 0, 0.09 * w * (1 - win));
      const y = hip.position.y + 0.46 + 0.68 * win, z = hip.position.z + 0.38 - 0.16 * win; play.position.set(0.05 * w, y, z); play.rotation.order = "YXZ"; play.rotation.set(-0.5, Math.PI, 0.25 * w * (1 - win));
      for (const i of [0, 1]) { const k = i ? 1 : -1; reach(i, 0.2 + 0.05 * w * k, y + 0.05 * w * k * (1 - win) + 0.012 * s(t * 17 + i * 2), z - 0.02, 0.9); }
      head.rotation.set(0.3 - 0.32 * win, 0, 0.12 * w * (1 - win)); face(win > 0.25 ? "happy" : "open", win > 0.25 ? "grin" : "flat", win > 0.25 ? "up" : "mad", t);
    },
    call(t, chair) {
      const on = clamp(s(t * 0.7) * 4 + 1, 0, 1), ha = LAUGH(t + 3, 8.7, 1.7); show(phone, true); settle(chair);
      lean(-0.03, 0.14 * s(t * 0.45), 0.05 * s(t * 0.8)); head.rotation.set((0.1 * Math.abs(s(t * 3.2)) - 0.03) * (1 - on) - 0.12 * ha, 0.4 * s(t * 0.45 + 0.6), -0.14); atHead(1, 0.31, -0.02, 0.06);
      if (chair && on < 0.05) reach(0, 0.24, SEAT.top + 0.09, 0.5); else arm(0, -0.55 - 0.2 * s(t * 2.1) * on, 0.2 + 0.15 * s(t * 1.6), -0.95 - 0.4 * s(t * 3.3) * on, 0.15);
      face(ha > 0.25 ? "happy" : "open", ha > 0.25 ? "grin" : on > 0.5 && s(t * 11) > -0.1 ? "talk" : "smile", on > 0.5 ? "up" : "calm", t);
    },
    coffee(t, chair) {
      const c = (t % 7) / 7, k = c < 0.5 ? 0 : c < 0.62 ? soft((c - 0.5) / 0.12) : c < 0.76 ? 1 : c < 0.88 ? 1 - soft((c - 0.76) / 0.12) : 0; settle(chair);
      lean(-0.03, 0.06 * s(t * 0.5), -0.04); const y = hip.position.y + 0.5 + 0.23 * k, x = 0.44 - 0.4 * k, z = hip.position.z + 0.26 + 0.09 * k; show(brew, true); cup.position.set(x, y, z); cup.rotation.x = -0.5 * k;
      fumes.forEach((q, i) => { const u = (t * 0.4 + i / 3) % 1, a = s(u * Math.PI) * (1 - k); q.off = a < 0.1; const w = a * (0.07 - 0.045 * me.eye); q.m = mat((0.06 - 0.025 * me.eye) * s(u * 7 + i * 2), 0.15 + (0.6 - 0.2 * me.eye) * u, 0, w, 0.085 * a, w, 0, 0, 0); });
      reach(1, x + 0.1 * (1 - k) + 0.09 * k, y - 0.03, z - 0.05, 0.8); if (chair) reach(0, 0.2, SEAT.top + 0.09, 0.47); else arm(0, -0.45, 0.1, -0.7);
      head.rotation.set(0.05 - 0.15 * k, (1 - k) * (0.45 + 0.3 * s(t * 0.6)), 0); face(k > 0.5 || c > 0.8 ? "shut" : "open", k > 0.5 ? "flat" : "smile", c > 0.76 ? "up" : "calm", t);
    },
    snack(t, chair) {
      const c = (t % 2.8) / 2.8, k = c < 0.35 ? soft(c / 0.35) : c < 0.5 ? 1 : c < 0.85 ? 1 - soft((c - 0.5) / 0.35) : 0; settle(chair); lean(-0.02, -0.06, 0.05 + 0.02 * s(t * 0.8));
      const y = hip.position.y + 0.5, z = hip.position.z + 0.27; show(chips, true); show(chip, c < 0.42); bag.position.set(-0.42, y, z); bag.rotation.set(-0.15, -0.35, 0.12); reach(0, 0.42, y - 0.12, z - 0.05);
      head.rotation.set(0.06, -0.45 + 0.35 * k, 0.04 * s(t * 1.1)); A.set(0.04, -0.05, 0.3).applyQuaternion(head.quaternion).add(head.position).applyQuaternion(hip.quaternion).add(hip.position); reach(1, A.x * k - 0.12 * (1 - k), A.y * k + (y + 0.18) * (1 - k), A.z * k + (z + 0.05) * (1 - k), 0.9);
      face("open", k > 0.8 || c > 0.5 && s(t * 13) > 0 ? "talk" : "smile", "calm", t);
    },
    chat(t, chair) {
      const { yaw, side } = me.mate, mine = Math.floor(t / 3.4) % 2 === side, u = (t % 3.4) / 3.4, ha = LAUGH(t, 13.6, 2.2), y = clamp(yaw, -1.6, 1.6), body = chair ? clamp(y * 0.15, -0.22, 0.22) : y * 0.6; settle(chair);
      lean(0.02 + 0.02 * s(t * 1.7) * (mine ? 1 : 0), body, 0); hip.position.y += 0.012 * Math.abs(s(t * 13)) * ha; head.rotation.set(mine ? 0.04 * s(t * 4) : 0.08 * Math.max(0, s(t * 5)), clamp(y - body, -1.25, 1.25), mine ? 0.06 * s(t * 2.3) : 0.08);
      if (mine) { arm(0, -0.5 + 0.2 * s(t * 3.1), 0.05, -1.45 + 0.35 * s(t * 4.3), -0.1); arm(1, -0.5 + 0.2 * s(t * 2.7 + 1), 0.05, -1.45 + 0.35 * s(t * 3.7 + 2), -0.1); }
      else if (chair) { reach(0, 0.18, SEAT.top + 0.09, 0.47); reach(1, 0.18, SEAT.top + 0.09, 0.47); } else { arm(0, -0.5, 0.1, -0.7); arm(1, -0.5, 0.1, -0.7); }
      const pop = mine && ha < 0.2 ? Math.min(1, u * 9, (1 - u) * 9) : 0; if (pop > 0.05) { show(says, true); dots.forEach((q, i) => { q.off = u * 4.5 < i + 0.3; }); bub.position.set(0, hip.position.y + 1.42, hip.position.z); toYou(bub); bub.scale.setScalar(pop); }
      face(ha > 0.2 ? "happy" : "open", ha > 0.2 ? "grin" : mine && s(t * 10) > -0.2 ? "talk" : "smile", mine || ha > 0.2 ? "up" : "calm", t);
    },
    type(t, chair) {
      const go = clamp(s(t * 1.15) * 3 + 2.1, 0, 1), c = (t % 3.7) / 3.7, hit = c > 0.86 ? s((c - 0.86) / 0.14 * Math.PI) : 0, side = soft(clamp(s(t * 0.75) * 2.5 + 0.5, 0, 1)) - 0.5;
      desk(chair, 0.2 + 0.05 * go + 0.025 * s(t * 2.3), 0.12 * side, 0.05 * s(t * 1.9));
      for (const i of [0, 1]) { const q = t * 15 + i * 2.6, up = Math.max(0, s(q)) * go; key(i, chair, 0.1 + 0.045 * s(t * 2.7 + i * 2) * go + (i ? 0.07 * hit : 0), 0.045 * up + (i ? 0.13 * hit : 0), 0.02 * s(q * 0.37) * go); }
      head.rotation.set(0.12 + 0.14 * clamp(s(t * 0.9 + 1) * 3 - 1.6, 0, 1) + 0.035 * s(t * 7.5) * go - 0.1 * hit, 0.55 * side, 0.05 * s(t * 1.3)); face("open", "flat", hit > 0.3 ? "mad" : "calm", t);
    },
    write(t, chair) {
      const c = (t * 0.45) % 1, up = clamp(s(t * 0.8) * 4 - 2.6, 0, 1), go = 1 - up; show(pen, true); lean(0.28 - 0.14 * up, 0.05, 0.02 * s(t));
      reach(0, 0.13, SEAT.top + 0.09, 0.53); reach(1, -0.03 + 0.16 * c, SEAT.top + 0.13 + 0.015 * s(t * 16) * go, 0.53 + 0.02 * s(t * 13) * go, 0.8); head.rotation.set(0.3 - 0.45 * up, 0.12 - 0.2 * c * go, 0.08 * go); face("open", "flat", up > 0.5 ? "up" : "calm", t);
    },
    drag(t, chair) {
      if (!chair) return DO.type(t, chair);
      const x = s(t * 1.7) + 0.4 * s(t * 3.9), z = s(t * 2.3 + 1), tap = Math.max(0, s(t * 1.7 + 1.2) * 4 - 3) * Math.abs(s(t * 12));
      desk(chair, 0.24 + 0.03 * s(t * 1.1), -0.1, 0.03 * s(t * 1.7)); key(0, chair, 0.12, 0, 0); show(mouse, true); puck.position.set(0.32 + 0.035 * x, SEAT.top, SEAT.keys - 0.02 + 0.035 * z); puck.rotation.y = -0.2 * x;
      reach(1, puck.position.x, SEAT.top + 0.105 + 0.02 * tap, puck.position.z - 0.02); head.rotation.set(0.08 - 0.08 * z, 0.32 * x * 0.7, 0.03 * x); face("open", "flat", "calm", t);
    },
    read(t, chair) {
      const c = (t * 0.55) % 1, x = c < 0.8 ? c / 0.8 : 1 - (c - 0.8) / 0.2, down = 0.06 * s(t * 0.5);
      desk(chair, 0.28 + 0.02 * s(t * 0.8), -0.06, 0.06); head.rotation.set(0.06 + down, 0.34 - 0.68 * soft(x), 0.1 + 0.03 * s(t * 1.2)); chin(0, t);
      if (chair) { show(mouse, true); puck.position.set(0.32, SEAT.top, SEAT.keys); puck.rotation.y = 0; reach(1, 0.32, SEAT.top + 0.105 + 0.012 * Math.max(0, s(t * 6)), SEAT.keys - 0.02 + 0.015 * s(t * 6)); } else key(1, chair, 0.1, 0.03 * Math.max(0, s(t * 6)), 0);
      face("open", "flat", s(t * 0.7) > 0.3 ? "worry" : "calm", t);
    },
    think(t, chair) {
      const c = (t % 5) / 5, ah = c > 0.72 ? s((c - 0.72) / 0.28 * Math.PI) : 0;
      desk(chair, 0.1 + 0.08 * ah, 0.06 * s(t * 0.9), 0); key(0, chair, 0.13, 0.035 * Math.max(0, s(t * 11)) * (1 - ah), 0); head.rotation.set(-0.22 + 0.3 * ah + 0.07 * s(t * 9) * ah, 0.4 * s(t * 0.9) * (1 - ah), 0.16 * (1 - ah)); chin(1, t); face("open", ah > 0.4 ? "smile" : "flat", "up", t);
    },
    point(t, chair) {
      if (!chair) return DO.read(t, chair);
      const x = 0.1 + 0.16 * s(t * 1.5), y = 0.98 + 0.07 * s(t * 2.6);
      desk(chair, 0.27, -0.12, 0); key(0, chair, 0.12, 0, 0); reach(1, x, y, 0.72, 0.9); head.rotation.set(0.1 - 0.4 * (y - 0.98), 0.3 * s(t * 1.5) + 0.1, 0.05); face("open", s(t * 7) > 0.2 ? "talk" : "flat", "calm", t);
    },
    sip(t, chair) {
      show(mug, true); const k = soft(clamp(s(t * 1.4) * 1.5 + 0.3, 0, 1));
      desk(chair, 0.14 - 0.12 * k, 0, 0); key(0, chair, 0.12, 0.03 * Math.max(0, s(t * 12)) * (1 - k), 0); drink(k, chair); head.rotation.set(0.05 - 0.3 * k, 0.12 * s(t) * (1 - k), 0); face(k > 0.7 ? "shut" : "open", "flat", "calm", t);
    },
    stretch(t, chair) { const k = 0.5 + 0.5 * s(t * 1.3); show(laptop, !chair); if (chair) hip.position.z = 0.13; lean(-0.03 - 0.07 * k, 0, 0.06 * s(t * 0.9)); arm(0, 0, 2.5 + 0.3 * k, 0, 0.5); arm(1, 0, 2.5 + 0.3 * k, 0, 0.5); head.rotation.x = -0.3; face("shut", "talk", "up", t); },
    wave(t) { const w = s(t * 7); arm(1, 0, 2.3 + 0.12 * w, 0, 0.35 + 0.5 * w); arm(0, 0, 0.12); hip.rotation.z = -0.05 * w; head.rotation.set(-0.6, 0, 0.1 * w); hip.position.y = 0.62 + 0.03 * Math.abs(w); face("open", s(t * 9) > -0.2 ? "talk" : "flat", "up", t); },
    both(t) { const w = s(t * 8); arm(0, 0, 2.35 + 0.25 * w, 0, 0.3); arm(1, 0, 2.35 + 0.25 * w, 0, 0.3); hip.position.y = 0.62 + 0.08 * Math.abs(w); head.rotation.x = -0.6; face("open", "talk", "up", t); },
    wait(t) { arm(0, 0.1, 0.95, 0, -1.55); arm(1, 0.1, 0.95, 0, -1.55); legs[1].rotation.x = -0.28 * Math.max(0, s(t * 9)); head.rotation.set(-0.45, 0.3 * s(t * 0.9), 0.08); face("open", "flat", "calm", t); },
    watch(t) { arm(0, -1.0, -0.5, -1.0, 0); arm(1, 0.1, 0.95, 0, -1.55); head.rotation.set(0.15, -0.35, 0); legs[1].rotation.x = -0.25 * Math.max(0, s(t * 8)); face("open", "sad", "worry", t); },
    clutch(t) { arm(0, -2.75, 0.3, -0.5, -0.95); arm(1, -2.75, 0.3, -0.5, -0.95); hip.rotation.x = 0.2 + 0.05 * s(t * 1.6); head.rotation.set(0.25, 0.5 * s(t * 3.2), 0); face("shut", "sad", "worry", t); },
    bang(t) { const k = Math.max(0, s(t * 4.2)) ** 2; lean(0.2 + 0.14 * k); hip.position.z = 0.075; head.position.set(0, 0.8 - 0.1 * k, 0.02 + 0.06 * k); head.rotation.x = 0.2 + 0.55 * k; for (const i of [0, 1]) reach(i, 0.3, SEAT.top + 0.09, 0.5, 0.9); face("shut", "sad", "worry", t); },
    shrug(t) { const k = 0.5 + 0.5 * s(t * 2.2); arm(0, -0.35, 0.5 + 0.25 * k, -0.5, 1.2); arm(1, -0.35, 0.5 + 0.25 * k, -0.5, 1.2); head.rotation.set(-0.35, 0.25 * s(t * 1.7), 0.18); face("open", "sad", "worry", t); },
    jump(t) { const c = t % 2.4, j = c < 1.2 ? Math.abs(s(c / 0.6 * Math.PI)) : 0; hip.position.y = 0.62 + 0.34 * j; for (const i of [0, 1]) { arm(i, 0, 2.4 + 0.2 * s(t * 9) * (c < 1.2 ? 1 : 0.2), 0, 0.25); legs[i].rotation.z = (i ? 1 : -1) * 0.3 * j; } head.rotation.x = -0.6; face("happy", "grin", "up", t); },
    fist(t) { const k = Math.abs(s(t * 4)); arm(1, -0.3, 2.5 + 0.35 * k, 0, 0.1 - 0.9 * (1 - k)); arm(0, 0.1, 0.95, 0, -1.55); hip.position.y = 0.62 + 0.07 * k; hip.rotation.z = -0.08; head.rotation.set(-0.55, 0.15, 0.08); face("happy", "grin", "up", t); },
    clap(t) { const k = Math.abs(s(t * 9)); for (const i of [0, 1]) arm(i, -0.75, -0.3 + 0.35 * k, -0.8, -0.35); hip.position.y = 0.62 + 0.04 * k; head.rotation.set(-0.5, 0, 0.1 * s(t * 2)); face("happy", "smile", "up", t); },
    nap(t, chair) {
      const b = s(t * 1.5), k = n % 2 ? 1 : -1; zzz(t, chair, k); face("shut", "flat", "calm", t);
      if (!chair) { lean(0.35 + 0.03 * b); head.position.y = 0.74; head.rotation.set(0.6, 0, 0); arm(0, -0.8, 0.45, -0.5); arm(1, -0.8, 0.45, -0.5); return; }
      hip.position.z = 0.05; lean(0.42 + 0.015 * b); head.position.set(0, (L.style === "long" ? 0.63 : 0.585) + 0.008 * b, 0.21); head.rotation.set(L.style === "long" ? 0.25 : -0.05, k * 1.05, -k * 0.35); reach(0, 0.02, SEAT.top + 0.09 + (k > 0 ? 0.09 : 0), 0.49, 1.6); reach(1, 0.02, SEAT.top + 0.09 + (k > 0 ? 0 : 0.09), 0.49, 1.6);
    },
    slump(t, chair) {
      const b = s(t * 1.5); zzz(t, chair, 1); if (chair) hip.position.z = 0.15; lean((chair ? -0.13 : -0.2) + 0.02 * b); head.rotation.set((back ? -0.25 : -0.7) + 0.05 * b, 0, 0.12); arm(0, 0.12, 0.2, -0.1); arm(1, 0.12, 0.2, -0.1); face("shut", b > 0 ? "talk" : "flat", "calm", t);
    },
    rest(t, chair) {
      show(mug, true); const k = soft(clamp(s(t * 0.9) * 1.8 - 0.5, 0, 1)); if (chair) hip.position.z = 0.135; lean(-0.04, 0.13 + 0.03 * s(t * 0.7), 0);
      legs[0].rotation.set(-1.5, 0.05, 0); legs[1].rotation.set(chair ? -1.42 : -1.7 + 0.1 * s(t * 2.4), 0.35, 0);
      arm(0, 0.25, 0.5, -0.4); drink(k, chair); if (back) head.position.z = 0.07; head.rotation.set((back ? 0.05 : -0.1) - (back ? 0.05 : 0.2) * k, 1.0 - 0.8 * k + 0.12 * s(t * 0.7), 0); face(k > 0.4 ? "shut" : "open", k > 0.4 ? "flat" : "smile", "calm", t);
    },
  };
  const STATES = { working: [4.5, ["type", "drag", "type", "read", "type", "think", "type", "drag", "sip", "type", "point", "read", "stretch"]], blocked: [4, ["wave", "wave", "wait", "both", "wave", "watch"]], stuck: [5, ["clutch", "bang", "clutch", "shrug"]], fresh: [5, ["jump", "fist", "jump", "clap"]], snooze: [9, ["rest"]], done: [36, ["scroll", "coffee", "call", "nap", "game", "scroll", "coffee", "snack", "slump"]] };
  const NIGHT = ["nap", "slump"];
  const PAPER = ["write", "write", "think", "write", "sip", "write", "stretch"];
  const me = { group: g, parts, name, state: "", key: "", from: -9, phase: (n % 997) / 997 * 20, away: false, eye: 0, to: 0, mate: null, tell: "", late: false, bed: null,
    wear(st, c) { if (st === me.state) return; me.state = st; if (!boss) for (const q of cloth) q.color.set(c || (sec ? PINK : STATE_COLOR[st] || STATE_COLOR.done)); },
    note(t, still) {
      begin("note", t, still); reset(); show(board, true); arm(0, -0.75, -0.35, -0.8); arm(1, -0.9 + 0.05 * s(t * 11), -0.4 + 0.09 * s(t * 5), -0.8);
      const up = s(t * 0.8) > 0.55; head.rotation.set(up ? -0.45 * (1 - me.eye) : 0.2, up ? 0.5 * s(t * 1.3) : 0, 0); face("open", up ? "smile" : "flat", "calm", t); blend(t);
    },
    report(t, still) {
      begin("report", t, still); reset(); show(board, true); pad.rotation.set(0.35, Math.PI, 0); pad.position.set(-0.16, 0.42, 0.33);
      arm(0, -0.62, -0.1, -1.35, -0.55); arm(1, -0.35 + 0.18 * s(t * 2.7 + 1), 0.22, -1.35 + 0.3 * s(t * 3.7 + 2), 0.35); lean(0.03 + 0.015 * s(t * 1.7));
      head.rotation.set(-0.5 * (1 - me.eye) + 0.05 * s(t * 4), 0, 0.06 * s(t * 2.3)); face("open", s(t * 10) > -0.2 ? "talk" : "smile", "up", t); blend(t);
    },
    stand(what, t) {
      begin(what, t); reset(); if (what === "hear") { arm(0, -0.25, -0.2, -0.75, -0.7); arm(1, -0.25, -0.2, -0.75, -0.7); head.rotation.set(0.05 + 0.16 * Math.max(0, s(t * 5)) * (s(t * 1.1) > -0.2), 0, 0.03); face("open", "smile", "up", t); }
      else { arm(0, -0.3, 0.1, -0.9); arm(1, -0.45 + 0.2 * s(t * 3), 0.2, -1.2 + 0.3 * s(t * 4.1)); head.rotation.set(0.04 * s(t * 4), 0, 0.05 * s(t * 2.3)); face("open", s(t * 10) > -0.2 ? "talk" : "smile", "up", t); } blend(t);
    },
    chief(what, t) {
      begin(what, t); reset(); sit("boss"); lean(0.06, 0, 0); reach(0, 0.24, SEAT.top + 0.09, 0.47, 0.9);
      if (what === "beckon") { arm(1, -1.5, 0.35, -0.55 - 0.45 * (0.5 + 0.5 * s(t * 8))); head.rotation.set(-0.05, 0, 0.05); face("open", s(t * 9) > 0 ? "talk" : "flat", "up", t); }
      else if (what === "say") { reach(1, 0.2 + 0.08 * s(t * 2.1), SEAT.top + 0.24 + 0.09 * s(t * 5.3), 0.5, 1); head.rotation.set(-0.03 + 0.05 * s(t * 4.3), 0.1 * s(t * 1.3), 0.03); face("open", s(t * 10) > -0.2 ? "talk" : "flat", "calm", t); }
      else { reach(1, 0.24, SEAT.top + 0.09, 0.47, 0.9); head.rotation.set(0.02 + 0.09 * Math.max(0, s(t * 4)), 0, 0); face("open", "flat", "calm", t); }
      plant(); blend(t);
    },
    walk(t) { me.run(t, false); show(board, true); arm(0, -0.75, -0.35, -0.8); arm(1, -0.8, -0.35, -0.8); },
    ouch(u, chair, n, t) {
      const st = me.state, seat = st !== "blocked" && st !== "fresh" && st !== "stuck" || chair && st === "stuck", busy = st === "working", long = n ? 9 : 5; if (u > long || u < 0) return false;
      const k0 = n ? "ouch" : "gasp"; if (me.key !== k0 + n) { if (n) { me.from = -9; me.key = k0 + n; } else begin(k0 + n, t, false); } reset();
      const cry = (c, m, sp) => { show(tears, true); tears.forEach((q, i) => { const w = (c * sp + i / 6) % 1, d = i % 2 ? 1 : -1; q.off = w > 0.8; q.m = mat(d * (0.14 + m * w), 0.12 + 0.55 * w - 1.1 * w * w, 0.2 - 0.05 * w, 0.034 * (1.2 - w), 0.05 * (1.2 - w), 0.034 * (1.2 - w), 0, 0, -d * 0.6); }); };
      const shout = (y = 1) => { for (const j in mouths) show(mouths[j], false); show(yell, true); yell[0].m = mat(0, -0.03, 0.235, 0.08, 0.08 * y, 0.03); };
      const rub = () => { for (const i of [0, 1]) reach(i, 0.17, hip.position.y + 0.03 + 0.035 * s(u * 16 + i * 3), hip.position.z - 0.24, 1.6); };
      const steam = () => { show(heat, true); heat.forEach((q, i) => { const w = (u * 0.9 + i / 3) % 1, a = s(w * Math.PI) * 0.06; q.m = mat((i - 1) * 0.13 + 0.04 * s(w * 6 + i), 0.02 + w * 0.42, -0.3 - 0.12 * w, a, a * 1.3, a, 0, 0, 0); }); };
      const low = seat ? (chair ? 0.48 : 0.16) : 0.62, z0 = seat && chair ? 0.09 : 0;
      if (!n) {
        const j = u < 0.45 ? s(u / 0.45 * Math.PI) : 0; if (seat) sit(chair); hip.position.y += 0.16 * j;
        if (u < 0.6) { for (const i of [0, 1]) arm(i, -0.5 - 0.7 * j, 0.5 * j, -1.2); face("open", "talk", "up", t); head.rotation.x = -0.12 * j; }
        else if (busy) { DO.type(t * 1.7, chair); face("open", "sad", "worry", t); }
        else if (seat) { lean(0.02 + 0.006 * s(u * 30)); for (const i of [0, 1]) if (chair) reach(i, 0.17, SEAT.top + 0.09, 0.47); else arm(i, -0.55, 0.05, -0.6); head.rotation.set(-0.02, 0.5 * s(u * 1.7), 0); face("open", "flat", "worry", 0.5); }
        else { arm(0, 0, 0.1); arm(1, 0, 0.1); face("open", "flat", "worry", 0.5); }
        if (seat) plant(); return true;
      }
      const turned = seat && chair && Math.abs(me.hit.from === undefined ? 0 : Math.atan2(Math.sin(me.hit.from - g.rotation.y), Math.cos(me.hit.from - g.rotation.y))) > 1.7, AIR = 0.62, at = me.hit.from === undefined ? 0 : Math.atan2(Math.sin(me.hit.from - g.rotation.y), Math.cos(me.hit.from - g.rotation.y)), back = Math.abs(at) > 2.6 ? 1 : Math.sign(at) || 1, see = Math.min(Math.abs(at), 1.9) * back, trunk = clamp(see * 0.3, -0.45, 0.45), neck = clamp(see - trunk, -1.35, 1.35);
      if (u < 0.07) {
        if (seat) sit(chair); lean(-0.3); for (const i of [0, 1]) arm(i, 0.5, 0.9, -0.3); head.rotation.x = -0.35; face("shut", "talk", "worry", t); shout(0.8); if (seat) plant(); return true;
      }
      if (u < 0.07 + AIR) {
        const w = (u - 0.07) / AIR, y = 4 * w * (1 - w), top = seat ? 1.12 : 1.05; hip.position.set(0, low + (top - low) * y, z0 - (chair && seat ? 0.05 : 0)); lean(-0.16 + 0.1 * w, n > 2 && turned ? w * (TAU + at) : n > 1 ? w * TAU : 0, 0.1 * s(u * 22));
        for (const i of [0, 1]) { const f = i ? 1 : -1; arm(i, 0.25 * s(u * 34 + i * 2), 2.2 + 0.45 * s(u * 38 + i * 3), 0, 0.3); legs[i].rotation.set((seat ? -0.75 * (1 - y) : 0) + 0.75 * s(u * 30) * f * y, 0, f * 0.32 * y); }
        head.rotation.set(-0.28, 0, 0.12 * s(u * 25)); face("shut", "talk", "worry", t); shout(1 + 0.25 * s(u * 40)); cry(u, 0.5, 2.2); shadow.off = false; return true;
      }
      const v = u - 0.07 - AIR;
      if (n >= 3 && v < 4.2) {
        const b = 0.5 + 0.5 * s(v * 9);
        if (turned) {
          hip.position.set(0, 0.56, 0.12); lean(0.06 + 0.2 * b, at); for (const j of legs) j.rotation.x = 1.45; shadow.off = true;
          for (const i of [0, 1]) { const k = i ? 1 : -1, x = k * 0.035, f = 0.37 + 0.05 * b; reach(i, k * (x * Math.cos(at) + f * Math.sin(at)), hip.position.y + 0.56 - 0.1 * b, hip.position.z - x * Math.sin(at) + f * Math.cos(at), 1.1); }
        } else { if (seat) sit(chair); lean(0.1 + 0.3 * b); for (const i of [0, 1]) reach(i, 0.035, hip.position.y + 0.5 - 0.08 * b, hip.position.z + 0.36, 1.1); } head.rotation.set(-0.2 - 0.25 * b * (1 - 0.4), 0, 0.06 * s(v * 5)); face(s(v * 4) > 0 ? "open" : "shut", "talk", "worry", 0.5); cry(v, 0.22, 1.1);
        show(daze, true); daze.forEach((q, i) => { const a = v * 4.2 + i * TAU / 3; q.m = mat(0.36 * Math.cos(a), 0.44 + 0.03 * s(a * 2), 0.36 * s(a), 0.085, 0.085, 0.03, 0, 0, a * 2); }); if (seat && !turned) plant(); return true;
      }
      if (v < 2.1) {
        const b = Math.abs(s(v * 7.5)) * Math.exp(-v * 1.1); if (seat) sit(chair); hip.position.y += (seat ? 0.26 : 0.2) * b; if (chair && seat) hip.position.z = 0.12;
        if (!seat) { lean(0.3, 0.9 * s(v * 3), 0); legs[0].rotation.x = -0.5 * Math.max(0, s(v * 15)); legs[1].rotation.x = -0.5 * Math.max(0, -s(v * 15)); } else lean(0.2 + 0.05 * s(v * 9), trunk * soft(clamp(v * 2, 0, 1)), 0.08 * s(v * 7.5));
        rub(); head.rotation.set(-0.1, neck * soft(clamp(v * 2.2 - 0.2, 0, 1)) + 0.12 * s(v * 8), 0.1 * s(v * 7)); face(v < 0.9 ? "shut" : "open", "sad", "worry", 0.5); if (v < 0.9) shout(0.7); cry(v, 0.26, 1.3); steam(); if (seat) plant(); return true;
      }
      if (seat) sit(chair); const e = u;
      if (busy) { DO.type(t * 2.1, chair); hip.rotation.x += 0.05; face("open", "flat", "mad", t); cry(e, 0.3, 1.4); }
      else if (seat) { lean(0.015 + 0.008 * s(e * 26)); for (const i of [0, 1]) if (chair) reach(i, 0.17, SEAT.top + 0.09, 0.47); else arm(i, -0.55, 0.05, -0.6); const g = (e * 0.35) % 1; head.rotation.set(-0.04, g > 0.5 ? neck * s((g - 0.5) / 0.5 * Math.PI) : 0, 0); face("open", "sad", "worry", 0.5); cry(e, 0.03, 0.45); }
      else { const b = 0.5 + 0.5 * s(e * 7); lean(0.08 + 0.18 * b); for (const i of [0, 1]) reach(i, 0.035, hip.position.y + 0.5, hip.position.z + 0.36, 1.1); head.rotation.set(-0.2, 0, 0); face("open", "sad", "worry", t); }
      if (seat) plant(); return true;
    },
    act(t, chair, still) {
      if (me.hit && !still) { if (t >= me.hit.at) { if (me.ouch(t - me.hit.at, chair, me.hit.n, t + me.phase)) { blend(t + me.phase); return; } me.hit = null; } }
      if (me.tell && chair && !still && me.state !== "blocked" && me.state !== "fresh") return me.chief(me.tell, t);
      let [every, list] = STATES[me.state] || STATES.done; if (chair === "book" && me.state === "working") list = PAPER; if (me.late && me.state === "done") list = chair ? NIGHT : ["nap"]; const seat = me.state !== "blocked" && me.state !== "fresh"; t += me.phase;
      const now = t - me.phase, m = me.state === "done" && !me.late && me.mate, talk = m && !m.pal.late && !m.pal.on && !m.pal.move && (now + m.off) % 84 < 36;
      const what = talk ? "chat" : turn(t, every, chair || me.state !== "stuck" ? list : ["clutch", "shrug"]);
      begin(what + (chair ? 1 : 0), t, still); reset(); if (seat) sit(chair); DO[what](what === "chat" ? now : t, chair); if (seat) plant();
      if ((!seat || me.state === "stuck") && head.rotation.x < 0) head.rotation.x *= 1 - me.eye;
      blend(t);
    },
    run(t, carry) {
      me.key = "run"; reset(); show(letter, carry); face("open", "smile", "up", t);
      const w = s(t); legs[0].rotation.x = w * 0.9; legs[1].rotation.x = -w * 0.9; hip.position.y = 0.62 + Math.abs(Math.cos(t)) * 0.07; hip.rotation.x = 0.1;
      if (carry) for (const i of [0, 1]) arm(i, -0.8, 0, -0.6); else { arm(0, -w * 0.8, 0.06, -0.7); arm(1, w * 0.8, 0.06, -0.7); }
    } };
  const maskOn = [part(head, 0, ["ball", L.tone || PANTS[0], 0, 0.1, 0.15, 0.215, 0.075, 0.1]), part(head, 0, ["ball", shade(L.tone || PANTS[0], -0.12), 0, 0.12, -0.02, 0.255, 0.035, 0.25])], hug = [part(hip, 0, ["box", "#FBF8F2", 0, 0.36, 0.3, 0.46, 0.42, 0.2])]; show(maskOn, false); show(hug, false);
  me.side = n % 2 ? 1 : -1; me.gear = (on, how) => { const mask = on && n % 5 < 3; show(maskOn, mask); if (mask) for (const k in eyes) show(eyes[k], false); show(hug, on && how === 2); };
  me.snores = (t) => { zzz(t, true, me.side); zz.position.z = -0.55; zz.position.y -= 0.37; zz.scale.multiplyScalar(0.55); };
  Object.assign(me, { cloth, rig: { hip, head, arms, elbows, legs, part, reset, begin, blend, arm, reach, atHead, lean, face, plant, show, cell, slab, shadow, held } });
  me.wear(state);
  return me;
}
export function takeSeats(old, list, chairs, kind, saved = {}, cap = () => Infinity) {
  const crew = new Map();
  for (const s of list) {
    let id = s.id || s.ticket || s.name;
    for (let i = 2; crew.has(id); i++) id = `${s.name} ${i}`;
    crew.set(id, Object.assign(old.get(id) || makePerson(s.name, kind(s), false, id, chairs === 1 && s.boss ? "boss" : null), { s }));
  }
  const all = [...crew.values()], used = new Set(), kept = new Set(), left = new Set();
  for (const [id, [i, gone]] of Object.entries(saved)) if (!crew.has(id)) (gone ? left : kept).add(i);
  const sit = (p, i) => { if (i === undefined || used.has(i) || i >= chairs && i >= cap()) return false; used.add(p.seat = i); return true; };
  const free = (from, to, ok) => { for (let i = from; i < to; i++) if (!used.has(i) && ok(i)) return i; };
  const chair = () => free(0, chairs, (i) => !kept.has(i) && !left.has(i)) ?? free(0, chairs, (i) => !kept.has(i));
  const rest = all.filter((p) => !sit(p, saved[p.s.id]?.[0])).filter((p) => kept.has(p.seat) || !sit(p, p.seat));
  for (const p of all) if (p.seat >= chairs && !p.on && !rest.includes(p)) { const i = chair(); if (i !== undefined) { used.delete(p.seat); used.add(p.seat = i); } }
  for (const p of rest) used.add(p.seat = chair() ?? free(chairs, Math.min(cap(), chairs + 999), (i) => !kept.has(i)) ?? free(0, Infinity, () => true));
  return crew;
}
export class Crowd {
  constructor(to) { this.to = to; this.all = new Set(); this.pets = []; this.beds = new Set(); this.mesh = {}; this.mat = lampy(new THREE.MeshLambertMaterial(), 0.5); this.dim = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.28, depthWrite: false }); }
  grow(k, n, near) {
    const old = this.mesh[k], geo = { box: near ? RB : UB, ball: near ? US : BALL, cube: UB, arc: ARC, cone: CONE, shade: UC, band: UB }[k] || MORE[k];
    if (old && old.instanceMatrix.count >= n) { old.geometry = geo; return old; }
    if (old) { this.to.remove(old); old.dispose(); }
    const e = this.mesh[k] = new THREE.InstancedMesh(geo, k === "shade" || k === "band" ? this.dim : SKINS[k] || this.mat, Math.ceil(n / 128) * 128);
    e.frustumCulled = false; e.setColorAt(0, new THREE.Color("#fff")); this.to.add(e);
    return e;
  }
  place(seen, near = true) {
    const list = [...[...this.all].filter((p) => p.group.visible && !p.away && seen(p.group.position)), ...this.pets.filter((p) => p.group.visible), ...[...this.beds].filter((p) => p.group.visible && seen(p.group.position))], n = {}, m = this.m ||= new THREE.Matrix4(), draw = (q) => !q.off && (near || !q.fine);
    for (const p of list) for (const q of p.parts) if (draw(q)) n[q.mesh] = (n[q.mesh] || 0) + 1;
    for (const k in n) { this.grow(k, n[k], near); n[k] = 0; }
    for (const p of list) {
      p.group.updateMatrixWorld(true);
      for (const q of p.parts) if (draw(q)) { const e = this.mesh[q.mesh], i = n[q.mesh]++; e.setMatrixAt(i, m.multiplyMatrices(q.to.matrixWorld, q.m)); e.setColorAt(i, q.color); }
    }
    for (const [k, e] of Object.entries(this.mesh)) { e.count = n[k] || 0; e.instanceMatrix.needsUpdate = e.instanceColor.needsUpdate = true; }
    return list.length;
  }
}
export { add, at, ball, Batch, BODY, box, cyl, rbox, root, UB, UC };
export function climb(P, x, z) {
  let y = 0;
  for (const { island: q } of P?.buildings || []) if (q) { const d = q.r - Math.hypot(x - q.x, z - q.z) + 0.25; if (d > 0) for (let i = 0; i < DAIS.steps; i++) { const k = clamp((d - i * DAIS.tread * SC) / 0.25, 0, 1); y += DAIS.rise * SC * k * k * (3 - 2 * k); } }
  return y;
}
export const LAWN = -1.4;
const FALLS = 0.5;
const paved = (P) => P.pads ||= [...P.buildings.map((B) => (outer.has(B.name) ? offset(B.out, outer.plinth(B.name)) : B.out)), ...P.paths.map((q) => band(q)), ...(P.office ? [terrace(P.office)] : []), ...yardOf(P)].map((p) => [p, [0, 1].map((i) => Math.min(...p.map((q) => q[i]))), [0, 1].map((i) => Math.max(...p.map((q) => q[i])))]);
export const stout = (B) => (outer.has(B.name) ? outer.plinth(B.name) - 0.1 : 0.4);
export function level(P, x, z, car) {
  if (!P) return 0; let d = FALLS;
  for (const [p, a, b] of paved(P)) {
    if (x < a[0] - d || x > b[0] + d || z < a[1] - d || z > b[1] + d) continue;
    if (inside([x, z], p)) return climb(P, x, z);
    d = Math.min(d, nearest(p, [x, z]).d);
  }
  const k = d / FALLS; return Math.max(LAWN * k * k * (3 - 2 * k), P.track ? low(P, x, z, car) : LAWN);
}
function low(P, x, z, car) {
  const { lap, ramp } = P.track, [a, b, c, d] = ramp.box; let y = lap.on(x, z) ? LAWN + 0.05 : LAWN;
  if (x > a - FALLS && x < c + FALLS && z > b - FALLS && z < d + FALLS) { const e = inside([x, z], ramp.out) ? 0 : nearest(ramp.out, [x, z]).d / FALLS; if (e < 1) y = Math.max(y, LAWN + (0.03 - LAWN) * ramp.k(x, z) * (1 - e * e * (3 - 2 * e))); }
  if (car) return y; const g = lap.stand ||= standOf(lap); if (Math.abs(x - g.x) < 22 && Math.abs(z - g.z) < 22) y = Math.max(y, LAWN + g.height(x, z)); return y;
}
export const world = (P) => { const [x0, z0, x1, z1] = P.box, far = Math.max(0, Math.hypot(x1 - x0, z1 - z0) / 2 - 190); return { x: (x0 + x1) / 2, z: (z0 + z1) / 2, far, hill: 270 + far, shore: (z1 - z0) / 2 + 62 }; };
export const rim = (P, x, z) => { const w = P.world ||= world(P); return Math.min(w.hill - 2 - Math.hypot(x - w.x, z - w.z), w.shore - 0.5 - (z - w.z)); };
function overSteps(P, { p, len, total }) {
  const near = (a, b) => P?.buildings.some(({ island: q }) => q && Math.min(Math.hypot(a[0] - q.x, a[1] - q.z), Math.hypot(b[0] - q.x, b[1] - q.z)) < q.r + Math.hypot(b[0] - a[0], b[1] - a[1])), out = [p[0]], at = [len[0]];
  for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], n = near(a, b) ? Math.max(1, Math.ceil((len[i] - len[i - 1]) / 0.15)) : 1; for (let j = 1; j <= n; j++) { out.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); at.push(len[i - 1] + (len[i] - len[i - 1]) * j / n); } }
  return { p: out, len: at, total };
}
export function makeLine(path, color, lane, P) {
  const { p, len, total } = overSteps(P, path);
  const n = p.length, pos = new Float32Array(n * 6), nor = new Float32Array(n * 4), run = new Float32Array(n * 4), index = [];
  p.forEach(([x, z], i) => {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    for (const k of [0, 1]) { const v = k * 2 - 1, j = i * 2 + k; pos.set([x, 0.1 + climb(P, x, z), z], j * 3); nor.set([-(b[1] - a[1]) / L, (b[0] - a[0]) / L], j * 2); run.set([len[i], v], j * 2); }
    if (i) index.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1);
  });
  const g = new THREE.BufferGeometry(), c = parseInt(color.slice(1), 16);
  for (const [k, a, s] of [["position", pos, 3], ["nor", nor, 2], ["run", run, 2]]) g.setAttribute(k, new THREE.BufferAttribute(a, s));
  g.setIndex(index);
  const e = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { px: { value: 0.1 }, wide: { value: 4 }, head: { value: 0 }, flip: { value: 0 }, total: { value: total }, lane: { value: lane }, color: { value: new THREE.Vector3((c >> 16) / 255, (c >> 8 & 255) / 255, (c & 255) / 255) } },
    vertexShader: `attribute vec2 nor, run;uniform float px, wide, lane, total;varying float S, V;
void main(){float h=wide*.5+2.;vec3 q=position;q.xz+=nor*run.y*h*px+vec2(.6,.8)*lane*wide*px*smoothstep(0.,5.,min(run.x,total-run.x));S=run.x;V=run.y*h;gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`,
    fragmentShader: `uniform float px, wide, head, flip, total;uniform vec3 color;varying float S, V;
void main(){float s=flip>.5?total-S:S,w=wide*.5,d=abs(V),t=wide*2.6;if(s>head)d=length(vec2(mod(s/px,t)-t*.5,V));
float on=1.-smoothstep(w-.6,w+.6,d),edge=.38*(1.-smoothstep(w+.8,w+2.,abs(V)));gl_FragColor=vec4(mix(vec3(.04,.05,.06),color,on),max(on,edge));}` }));
  e.frustumCulled = false; e.visible = false; e.renderOrder = -1;
  return e;
}
