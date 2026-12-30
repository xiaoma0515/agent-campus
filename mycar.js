
import * as THREE from "./three-188c.min.js";
import { build as parts, DOWN, SIDES, write } from "./car.js";
import { MORE, SKINS } from "./map3d.js";
const TAU = Math.PI * 2, s = Math.sin, c = Math.cos, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k;
const joint = (to, x = 0, y = 0, z = 0) => { const j = new THREE.Object3D(); j.position.set(x, y, z); to?.add(j); return j; };
const curve = (l) => (z) => {
  let i = 0; while (i < l.length - 2 && l[i + 1][0] < z) i++;
  const [a, b] = [l[i], l[i + 1]], h = b[0] - a[0], k = clamp((z - a[0]) / h, 0, 1), d = (b[1] - a[1]) / h, m = (p, q) => { const e = (q[1] - p[1]) / (q[0] - p[0]); return e * d <= 0 ? 0 : 2 * e * d / (e + d); }, m0 = i ? m(l[i - 1], a) : d, m1 = i < l.length - 2 ? m(b, l[i + 2]) : d, k2 = k * k, k3 = k2 * k;
  return (2 * k3 - 3 * k2 + 1) * a[1] + (k3 - 2 * k2 + k) * h * m0 + (3 * k2 - 2 * k3) * b[1] + (k3 - k2) * h * m1;
};
const FRONT = 1.98, REAR = -1.72, TAIL = -3.38, NOSE = 3.44, LOW = 0.25, CAB = [-1.12, 0.95], DOOR = [-0.64, 0.95];
const AXLES = [{ z: FRONT, r: 0.52, a: 0.585 }, { z: REAR, r: 0.57, a: 0.64 }];
const under = (z) => AXLES.reduce((y, w) => { const d = Math.abs(z - w.z); return d < w.a ? Math.max(y, w.r + Math.sqrt(w.a * w.a - d * d)) : y; }, LOW);
const wide = curve([[TAIL, 1.36], [-3, 1.47], [-2.4, 1.55], [REAR, 1.58], [-1.05, 1.53], [-0.3, 1.42], [0.4, 1.4], [1.2, 1.46], [FRONT, 1.53], [2.6, 1.5], [3.05, 1.42], [NOSE, 1.3]]);
const crease = curve([[TAIL, 1.0], [-2.6, 1.04], [REAR, 1.05], [-0.9, 0.98], [0.4, 0.88], [1.3, 0.83], [FRONT, 0.82], [2.65, 0.74], [3.1, 0.62], [NOSE, 0.5]]);
const crest = curve([[TAIL, 1.2], [-3, 1.27], [-2.4, 1.35], [REAR, 1.4], [-1.12, 1.33], [-0.5, 1.2], [0.4, 1.14], [1.2, 1.16], [FRONT, 1.2], [2.5, 1.1], [3.0, 0.88], [NOSE, 0.62]]);
const inset = curve([[TAIL, 0.9], [REAR, 0.85], [-0.6, 0.87], [0.95, 0.86], [FRONT, 0.84], [2.7, 0.82], [NOSE, 0.8]]);
const valley = curve([[TAIL, 1.14], [-2.4, 1.2], [REAR, 1.22], [-1.12, 1.26], [0.95, 1.1], [1.4, 1.03], [FRONT, 0.93], [2.6, 0.81], [3.05, 0.7], [NOSE, 0.6]]);
const ridge = curve([[TAIL, 0.02], [REAR, 0.03], [-1.12, 0.03], [0.95, 0.06], [FRONT, 0.075], [2.8, 0.06], [NOSE, 0.02]]);
const spine = curve([[TAIL, 1.15], [-2.4, 1.21], [REAR, 1.25], [-1.12, 1.29], [0.95, 1.2], [1.4, 1.11], [FRONT, 0.985], [2.6, 0.855], [3.05, 0.745], [NOSE, 0.64]]);
const vee = curve([[TAIL, 0.62], [REAR, 0.62], [0.95, 0.66], [FRONT, 0.52], [NOSE, 0.26]]);
const scoop = curve([[TAIL, 0.02], [-1.1, 0.05], [-0.75, 0.17], [-0.2, 0.13], [0.9, 0.03], [1.3, 0.05], [2.6, 0.02], [NOSE, 0.02]]);
const ring = (z) => {
  const w = wide(z), y0 = under(z), h = Math.max(crest(z), y0 + 0.07), y = Math.max(crease(z), y0 + 0.03), b = Math.max(0.42, y0 + 0.01);
  return [[w - 0.09, y0], [w - 0.03, Math.min(b, y - 0.015)], [w - scoop(z), mix(Math.min(b, y - 0.015), y, 0.55)], [w, y], [w * inset(z), h], [w * vee(z), valley(z)], [w * vee(z) - 0.07, valley(z) + ridge(z)], [0, spine(z)]];
};
const warp = (x, y, z) => {
  if (z > 1.7) { const k = ((z - 1.7) / 1.74) ** 2; return [x, y, z - k * (0.62 * (x / 1.4) ** 2 + 0.5 * Math.max(0, 0.6 - y))]; }
  if (z < -2.3) { const k = ((-2.3 - z) / 1.08) ** 2; return [x, y, z + k * (0.2 * (x / 1.4) ** 2 + 0.5 * Math.max(0, 1.1 - y))]; }
  return [x, y, z];
};
const net = () => {
  const pos = [], idx = [], v = (p) => pos.push(...p) / 3 - 1, me = { pos, idx, v, quad: (a, b, d, e) => idx.push(a, b, d, a, d, e),
    grid(rows) { const r = rows.map((l) => l.map(v)); for (let i = 0; i + 1 < r.length; i++) for (let j = 0; j + 1 < r[i].length; j++) me.quad(r[i][j], r[i][j + 1], r[i + 1][j + 1], r[i + 1][j]); return me; },
    both(rows) { me.grid(rows); return me.grid(rows.map((l) => l.map(([x, y, z]) => [-x, y, z]).reverse())); },
    slab(p, off) { const q = p.map((a) => a.map((e, i) => e + off[i])), fan = (l) => { const r = l.map(v); for (let i = 1; i + 1 < r.length; i++) idx.push(r[0], r[i], r[i + 1]); }; fan(p); fan([...q].reverse()); p.forEach((a, i) => { const j = (i + 1) % p.length; fan([p[j], a, q[i], q[j]]); }); return me; },
    slabs(p, off) { me.slab(p, off); return me.slab(p.map(([x, y, z]) => [-x, y, z]).reverse(), [-off[0], off[1], off[2]]); },
    done() { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setIndex(idx); g.computeVertexNormals(); return g; } };
  return me;
};
const zs = (() => { const l = [...CAB, ...DOOR, TAIL, NOSE]; for (let i = 0; i <= 54; i++) l.push(mix(TAIL, NOSE, i / 54)); for (const w of AXLES) for (let i = 0; i <= 18; i++) l.push(w.z - w.a * c(i / 18 * Math.PI)); for (const w of AXLES) l.push(w.z - w.a - 0.004, w.z + w.a + 0.004); const u = l.sort((a, b) => a - b), keep = new Set([...CAB, ...DOOR]), out = []; for (const z of u) { if (out.length && z - out.at(-1) < 0.004) { if (keep.has(z)) out[out.length - 1] = z; continue; } out.push(z); } return out; })();
const between = (a, b) => zs.filter((z) => z >= a - 1e-6 && z <= b + 1e-6);
const skin = (z, t, out = 0) => { const r = ring(z), i = Math.min(6, Math.floor(t)), k = t - i, a = r[i], b = r[i + 1], n = [b[1] - a[1], a[0] - b[0]], L = Math.hypot(...n) || 1; return warp(mix(a[0], b[0], k) + n[0] / L * out, mix(a[1], b[1], k) + n[1] / L * out, z); };
const band = (g, l, j, n = 2) => g.both(Array.from({ length: n + 1 }, (_, i) => l.map((z) => skin(z, j + i / n * 0.9999))).reverse());
const patch = (g, a, b, out, n = 10) => { const at = (l, k) => { const u = k * (l.length - 1), i = Math.min(l.length - 2, Math.floor(u)); return [0, 1].map((q) => mix(l[i][q], l[i + 1][q], u - i)); }; return g.both([b, a].map((l) => Array.from({ length: n + 1 }, (_, i) => skin(...at(l, i / n), out)))); };
function shell() {
  const g = net();
  for (let j = 0; j < 7; j++) for (const l of j < 4 ? [between(TAIL, DOOR[0]), between(DOOR[1], NOSE)] : [between(TAIL, CAB[0]), between(CAB[1], NOSE)]) band(g, l, j, j === 6 ? 3 : 2);
  return g.done();
}
const doorSkin = (k) => { const g = net(), l = between(...DOOR); for (let j = 0; j < 4; j++) { const r = [0, 1].map((i) => l.map((z) => { const p = skin(z, j + i * 0.9999); return [p[0] * k, p[1], p[2]]; })); g.grid(k > 0 ? r.reverse() : r); } return g.done(); };
const doorCard = (k) => { const g = net(), l = between(...DOOR), y0 = LOW + 0.03, r = [l.map((z) => { const p = skin(z, 3.999); return [k * p[0], p[1], z]; }), l.map((z) => { const p = skin(z, 3.999); return [k * (p[0] - 0.1), p[1] - 0.05, z]; }), l.map((z) => [k * (wide(z) - 0.3), 0.8, z]), l.map((z) => [k * (wide(z) - 0.2), y0, z]), l.map((z) => [k * (wide(z) - 0.1), y0, z])]; g.grid(k > 0 ? r : r.reverse()); for (const z of DOOR) { const e = [...Array.from({ length: 5 }, (_, i) => { const p = skin(z, Math.min(3.999, i)); return [k * p[0], p[1], z]; }), [k * (skin(z, 3.999)[0] - 0.1), skin(z, 3.999)[1] - 0.05, z], [k * (wide(z) - 0.3), 0.8, z], [k * (wide(z) - 0.2), y0, z]], v = e.map(g.v), m = g.v([k * (wide(z) - 0.15), 0.75, z]); v.forEach((a, i) => g.idx.push(m, a, v[(i + 1) % v.length])); } return g.done(); };
const face = (end) => { const r = ring(end), y = (l, x) => { let i = 1; while (i < l.length - 1 && l[i][0] < x) i++; const [a, b] = [l[i - 1], l[i]], d = b[0] - a[0]; return mix(a[1], b[1], d ? clamp((x - a[0]) / d, 0, 1) : 1); }, top = [r[7], r[6], r[5], r[4], r[3]], low = [[0, r[0][1]], r[0], r[1], r[2], r[3]].map((p) => [...p]).filter((p, i, a) => !i || p[0] > a[i - 1][0]); return (x, v, out = 0) => { const u = Math.min(Math.abs(x), r[3][0]), p = warp(x, mix(y(low, u), y(top, u), v), end); p[2] += Math.sign(end) * out; return p; }; };
const nose = face(NOSE), rear = face(TAIL), W1 = ring(NOSE)[3][0], W2 = ring(TAIL)[3][0];
const cap = (at, w, k) => { const g = net(), r = Array.from({ length: 5 }, (_, j) => Array.from({ length: 25 }, (_, i) => at(mix(-w, w, i / 24), j / 4))); return g.grid(k > 0 ? r.reverse() : r); };
const stroke = (g, at, l, w, out, n = 6) => { const p = []; for (let i = 0; i + 1 < l.length; i++) for (let k = i ? 1 : 0; k <= n; k++) p.push([0, 1].map((q) => mix(l[i][q], l[i + 1][q], k / n))); const row = (d) => p.map((e, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], u = b[0] - a[0], v = (b[1] - a[1]) * 0.4, L = Math.hypot(u, v) || 1; return at(e[0] - v / L * d, e[1] + u / L * d / 0.4, out); }); return g.both([row(w / 2), row(-w / 2)]); };
function belly() {
  const g = net(), r = zs.map((z) => { const w = wide(z) - 0.1, y = under(z); return [[w, y], [w * 0.62, y], [w * 0.62, LOW], [-w * 0.62, LOW], [-w * 0.62, y], [-w, y]].map(([x, h]) => warp(x, h, z)); }); g.grid(r);
  g.idx.push(...cap(nose, W1, 1).idx.map((i) => i + g.pos.length / 3)); g.pos.push(...cap(nose, W1, 1).pos); g.idx.push(...cap(rear, W2, -1).idx.map((i) => i + g.pos.length / 3)); g.pos.push(...cap(rear, W2, -1).pos);
  return g.done();
}
function tub() {
  const g = net(), y = 0.4, l = between(...CAB), x = (z) => skin(z, 3.999)[0];
  g.grid(l.map((z) => [[wide(z) - 0.1, y, z], [-(wide(z) - 0.1), y, z]])); for (const z of [between(CAB[0], DOOR[0])]) g.both([z.map((e) => [x(e), crest(e), e]), z.map((e) => [x(e) - 0.08, crest(e) - 0.06, e]), z.map((e) => [x(e) - 0.1, y, e])]);
  for (const z of CAB) { const p = [[x(z), crest(z)], ...ring(z).slice(5)]; g.both([p.map(([u, v]) => [u, v, z]), p.map(([u]) => [u, y, z])]); }
  g.slabs([[wide(0.95) - 0.1, LOW, 0.95], [wide(0.95) - 0.1, 0.42, 0.95], [wide(-0.64) - 0.1, 0.42, -0.64], [wide(-0.64) - 0.1, LOW, -0.64]], [-0.18, 0, 0]);
  return g.done();
}
const HUMP = [-1.02, -3.02], hump = (k, u, a) => { const e = k * k * (3 - 2 * k), w = mix(0.44, 0.3, e), h = mix(0.56, 0, Math.pow(e, 0.8)), z = mix(HUMP[0], HUMP[1], k) + 0.1 * (1 - k) * Math.max(0, s(a)), sq = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.72); return [u * mix(0.56, 0.6, k) + w * sq(c(a)), mix(1.27, 1.19, k) + h * Math.pow(Math.max(0, s(a)), 0.8), z]; };
function humps() { const g = net(); for (const u of [1, -1]) g.grid(Array.from({ length: 17 }, (_, i) => Array.from({ length: 19 }, (_, j) => hump(i / 16, u, Math.PI * j / 18)))); return g.done(); }
function humpFace() { const g = net(); for (const u of [1, -1]) { const m = g.v([u * 0.56, 1.27, HUMP[0] + 0.02]), r = Array.from({ length: 19 }, (_, j) => g.v(hump(0, u, Math.PI * j / 18))); for (let j = 0; j < 18; j++) g.idx.push(m, r[j], r[j + 1]); } return g.done(); }
const pane = (u, v) => [u * mix(1.16, 1.02, v), mix(spine(0.95) - 0.02 - 0.09 * u * u, 1.62 - 0.12 * u * u, v), mix(1.32, 0.72, v) - 0.55 * u * u];
const glass = () => { const g = net(); return g.grid(Array.from({ length: 6 }, (_, j) => Array.from({ length: 17 }, (_, i) => pane(i / 8 - 1, j / 5)))).done(); };
function tube(g, pts, r) { const K = 6, rows = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], t = new THREE.Vector3(...b.map((e, q) => e - a[q])).normalize(), n = new THREE.Vector3(0.1, 1, 0.2).cross(t).normalize(), m = t.clone().cross(n); return Array.from({ length: K + 1 }, (_, j) => { const u = j / K * TAU; return p.map((e, q) => e + r * (c(u) * n.getComponent(q) + s(u) * m.getComponent(q))); }); }); return g.grid(rows); }
function carbon() {
  const g = net();
  const edge = Array.from({ length: 13 }, (_, i) => { const x = mix(0, 1.42, i / 12); return [x, warp(x, 0.25, NOSE)[2] + 0.16]; });
  for (let i = 0; i < 12; i++) { const [a, b] = [edge[i], edge[i + 1]]; g.slabs([[a[0], 0.2, a[1]], [b[0], 0.2, b[1]], [b[0], 0.2, b[1] - 0.6], [a[0], 0.2, a[1] - 0.6]], [0, 0.045, 0]); }
  g.slabs([[1.38, 0.21, 2.34], [1.42, 0.42, 2.46], [1.38, 0.21, 2.68]], [0.03, 0, 0]);
  g.slabs([[1.36, 0.2, 1.34], [1.52, 0.2, 1.3], [1.6, 0.2, -1.0], [1.36, 0.2, -1.04]], [0, 0.07, 0]);
  g.slabs([[1.5, 0.27, -1.02], [1.5, 0.52, -1.0], [1.5, 0.27, -0.55]], [0.06, 0, 0]);
  patch(g, [[-1.0, 0.7], [-0.68, 1.1], [-0.4, 1.62]], [[-1.05, 2.9], [-0.86, 2.8], [-0.4, 1.7]], 0.012, 12);
  patch(g, [[1.34, 1.2], [1.18, 1.3]], [[1.22, 2.9], [0.98, 2.6]], 0.012, 4);
  patch(g, [[2.5, 4.12], [2.0, 4.1]], [[2.42, 4.75], [1.75, 4.62]], 0.008, 6);
  patch(g, [[3.32, 3.1], [2.86, 3.06], [2.5, 3.3]], [[3.28, 3.98], [2.92, 3.98], [2.5, 3.36]], 0.012, 14);
  for (let i = 0; i < 6; i++) { const z = -1.42 - i * 0.24, y = spine(z) + 0.035 - i * 0.004, w = 0.2 + 0.035 * i; g.slab([[-w, y, z], [w, y, z], [w, y - 0.045, z - 0.2], [-w, y - 0.045, z - 0.2]].reverse(), [0, 0.025, 0]); }
  for (const x of [0.18, 0.5, 0.82, 1.12]) g.slabs([[x, 0.2, -2.5], [x, 0.56, -2.98], [x, 0.5, -3.3 + 0.1 * x * x], [x, 0.27, -3.22 + 0.1 * x * x]], [0.025, 0, 0]);
  g.slab([[-1.3, 0.26, -2.45], [1.3, 0.26, -2.45], [1.26, 0.55, -3.1], [-1.26, 0.55, -3.1]], [0, 0.03, 0]);
  tube(g, Array.from({ length: 17 }, (_, i) => pane(i / 8 - 1, 1)), 0.016);
  return g.done();
}
const Y = [[[3.24, 3.3], [3.0, 3.52]], [[3.0, 3.52], [2.62, 3.36]], [[3.0, 3.52], [2.86, 3.92]]];
function lampsW() { const g = net(); for (const [a, b] of Y) { const d = [a[0] - b[0], (a[1] - b[1]) * 0.5], L = Math.hypot(...d), n = [-d[1] / L * 0.026, d[0] / L * 0.026 / 0.5]; patch(g, [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]]], [[a[0] - n[0], a[1] - n[1]], [b[0] - n[0], b[1] - n[1]]], 0.026, 6); } return g.done(); }
function lampsR() { const g = net(); stroke(g, rear, [[0, 0.8], [0.62, 0.8], [0.86, 0.72]], 0.036, 0.03); stroke(g, rear, [[0.86, 0.72], [1.3, 0.86]], 0.036, 0.03); stroke(g, rear, [[0.86, 0.72], [1.2, 0.5]], 0.036, 0.03); return g.done(); }
function blades() { const g = net(); stroke(g, nose, [[0, 0.86], [0.7, 0.86], [1.28, 0.9]], 0.1, 0.02); stroke(g, nose, [[0.36, 0.72], [0.6, 0.05]], 0.07, 0.035); stroke(g, nose, [[0.98, 0.72], [0.82, 0.05]], 0.045, 0.03); stroke(g, rear, [[0, 0.99], [1.2, 0.99]], 0.07, 0.03); return g.done(); }
const HEX = Array.from({ length: 6 }, (_, i) => [c(i / 6 * TAU), s(i / 6 * TAU)]);
function pipes() { const g = net(); for (const k of [1, -1]) for (let i = 0; i < 6; i++) { const a = HEX[i], b = HEX[(i + 1) % 6], p = (q, r, z) => [k * 0.19 + q[0] * r, 0.72 + q[1] * r * 0.86, z]; g.grid([[p(a, 0.155, -3.1), p(b, 0.155, -3.1)], [p(a, 0.155, -3.42), p(b, 0.155, -3.42)]]); g.grid([[p(a, 0.155, -3.42), p(b, 0.155, -3.42)], [p(a, 0.12, -3.42), p(b, 0.12, -3.42)]]); g.grid([[p(a, 0.12, -3.42), p(b, 0.12, -3.42)], [p(a, 0.12, -3.2), p(b, 0.12, -3.2)]]); } return g.done(); }
function wing() { const g = net(), l = [[0, 0], [1.18, 0], [1.36, -0.05], [1.44, -0.26]]; for (let i = 0; i < 3; i++) { const [a, b] = [l[i], l[i + 1]], t = i > 1 ? 0.2 : 0; g.slabs([[a[0], a[1], 0.24 - (i > 1 ? 0 : 0)], [b[0], b[1], 0.24 - t * 0.4], [b[0], b[1] + 0.05, -0.24], [a[0], a[1] + 0.05, -0.24]].reverse(), [0, 0.035, 0]); } return g.done(); }
function struts() { const g = net(); g.slabs([[0.72, 0, 0.12], [0.72, 0, -0.1], [0.72, -0.62, 0.06], [0.72, -0.62, 0.3]], [0.035, 0, 0]); return g.done(); }
function tyre() { const g = net(), K = 36, p = [[-0.19, 0.78], [-0.21, 0.88], [-0.18, 0.975], [-0.12, 1], [0.12, 1], [0.18, 0.975], [0.21, 0.88], [0.19, 0.78], [0.1, 0.77]]; return g.grid(Array.from({ length: K + 1 }, (_, i) => p.map(([x, q]) => [x, q * c(i / K * TAU), q * s(i / K * TAU)]))).done(); }
function rim() {
  const g = net(), K = 40, at = (a, r, x) => [x, r * c(a), r * s(a)]; g.grid(Array.from({ length: K + 1 }, (_, i) => [at(i / K * TAU, 0.72, 0.02), at(i / K * TAU, 0.73, 0.2), at(i / K * TAU, 0.8, 0.215), at(i / K * TAU, 0.8, 0.17)]));
  for (let i = 0; i < 5; i++) for (const k of [1, -1]) { const a = i / 5 * TAU; g.slab([at(a + k * 0.02, 0.1, 0.2), at(a + k * 0.5, 0.12, 0.2), at(a + k * 0.3, 0.42, 0.185), at(a + k * 0.37, 0.75, 0.21), at(a + k * 0.21, 0.75, 0.21), at(a + k * 0.08, 0.4, 0.185)], [-0.05, 0, 0]); }
  g.slab(Array.from({ length: 6 }, (_, i) => at(i / 6 * TAU, 0.13, 0.23)), [-0.06, 0, 0]); return g.done();
}
const shadow = () => { const p = new THREE.Shape(), l = zs.map((z) => warp(wide(z) * 0.98, 0.3, z)); l.forEach(([x, , z], i) => (i ? p.lineTo(x, z) : p.moveTo(x, z))); for (const [x, , z] of l.reverse()) p.lineTo(-x, z); const g = new THREE.ShapeGeometry(p); g.rotateX(Math.PI / 2); return g; };
let built = false;
function build() {
  if (built) return; built = true; parts();
  const both = { side: THREE.DoubleSide }, add = (k, g, m) => { MORE[k] = g; SKINS[k] = m; };
  const paint = new THREE.MeshStandardMaterial({ roughness: 0.32, metalness: 0.7, ...both }), dull = new THREE.MeshLambertMaterial(both), satin = new THREE.MeshStandardMaterial({ roughness: 0.42, metalness: 0.6, ...both }), glow = new THREE.MeshBasicMaterial(both);
  add("xshell", shell(), paint); add("xhump", humps(), paint); add("xblade", blades(), paint); add("xdoorL", doorSkin(1), paint); add("xdoorR", doorSkin(-1), paint); add("xwing", wing(), paint);
  add("xbelly", belly(), dull); add("xtub", tub(), dull); add("xcardL", doorCard(1), dull); add("xcardR", doorCard(-1), dull); add("xface", humpFace(), dull); add("xcarbon", carbon(), dull); add("xstrut", struts(), dull); add("xtyre", tyre(), dull);
  add("xrim", rim(), satin); add("xpipe", pipes(), satin); add("xlampW", lampsW(), glow); add("xlampR", lampsR(), glow);
  add("xpane", glass(), new THREE.MeshLambertMaterial({ transparent: true, opacity: 0.32, depthWrite: false, ...both })); add("xshade", shadow(), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.32, depthWrite: false, ...both }));
  add("xplate", new THREE.PlaneGeometry(1, 1), new THREE.MeshLambertMaterial({ map: write(256, 64, (x) => { x.fillStyle = "#FFFFFF"; x.fillRect(0, 0, 256, 64); x.fillStyle = "#2B4C9B"; x.fillRect(0, 0, 26, 64); x.fillStyle = "#15181C"; x.font = "700 52px 'Barlow Semi Condensed', Barlow, 'DIN Condensed', sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("AGENT", 141, 35); }) }));
}
export const PAINT = "#1746D8";
const L = { paint: PAINT, trim: "#C9CDD2", rim: "#C9A24B", brake: "#F2B01E" };
const MID = 0.8;
export function makeMine() {
  build();
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), A = new THREE.Vector3(), B = new THREE.Vector3();
  const base = joint(null), shade = joint(base), air = joint(base, 0, MID), g = joint(air, 0, -MID), body = joint(g), parts = [], put = (to, mesh, q, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0, fine = 0) => { const p = { mesh, to, fine, color: new THREE.Color(q), m: M.clone().compose(A.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), B.set(sx, sy, sz)) }; parts.push(p); return p; };
  const K = "#15171A", D = "#0B0C0E", G = "#262A2F";
  put(shade, "xshade", "#000", 0, 0.05, 0); for (const k of ["xshell", "xhump", "xblade"]) put(body, k, L.paint); put(body, "xbelly", D); put(body, "xtub", K); put(body, "xface", K); put(body, "xcarbon", K); put(body, "xpane", "#9FB4C2"); put(body, "xlampW", "#FFFFFF"); put(body, "xlampR", "#FF2030"); put(body, "xpipe", "#A9B0B7"); for (const k of [1, -1]) put(body, "rod", "#050506", k * 0.19, 0.72, -3.36, 0.125, 0.04, 0.115, Math.PI / 2); put(body, "xplate", "#FFFFFF", 0, 0.5, -3.33, 0.6, 0.15, 1, 0.1, Math.PI); put(body, "box", K, 0, 0.5, -3.27, 0.66, 0.2, 0.1, 0.1);
  const doors = [1, -1].map((k) => { const j = joint(body, k * 1.3, 0.98, 0.9), o = [-k * 1.3, -0.98, -0.9]; put(j, k > 0 ? "xdoorL" : "xdoorR", L.paint, ...o); put(j, k > 0 ? "xcardL" : "xcardR", K, ...o); put(j, "box", L.trim, k * 1.12 + o[0], 0.86 + o[1], 0.05 + o[2], 0.05, 0.07, 0.9, 0, k * 0.03, 0, 1);
    put(j, "box", K, k * 1.3 + o[0], 1.22 + o[1], 0.78 + o[2], 0.3, 0.035, 0.06, 0, 0, k * 0.35); put(j, "box", L.paint, k * 1.5 + o[0], 1.33 + o[1], 0.77 + o[2], 0.26, 0.12, 0.15, 0, k * 0.2, 0); put(j, "box", "#AFC3CF", k * 1.5 + o[0], 1.33 + o[1], 0.69 + o[2], 0.22, 0.09, 0.02, 0, k * 0.2, 0, 1); return { j, k }; });
  const fin = joint(body, 0, 1.3, -3.02); put(fin, "xwing", L.paint); put(fin, "xstrut", K);
  for (const k of [-1, 1]) { const x = k * 0.54; put(body, "box", K, x, 0.52, -0.3, 0.84, 0.22, 0.92); put(body, "box", L.trim, x, 0.62, -0.28, 0.5, 0.08, 0.84); put(body, "box", K, x, 1.0, -0.84, 0.82, 0.98, 0.2, -0.24); for (const q of [-1, 1]) { put(body, "box", K, x + q * 0.36, 0.98, -0.72, 0.13, 0.66, 0.26, -0.24, 0, q * 0.06); put(body, "box", K, x + q * 0.38, 0.62, -0.24, 0.1, 0.2, 0.74); } put(body, "box", L.trim, x, 1.02, -0.74, 0.46, 0.76, 0.1, -0.24); put(body, "box", K, x, 1.56, -0.98, 0.46, 0.34, 0.16, -0.24); put(body, "box", L.trim, x, 1.56, -0.9, 0.3, 0.2, 0.04, -0.24, 0, 0, 1); }
  put(body, "box", K, 0, 0.6, 0.05, 0.22, 0.34, 1.7); put(body, "box", "#8E959C", 0, 0.78, 0.18, 0.1, 0.03, 0.5, 0, 0, 0, 1); put(body, "box", K, 0, 1.1, 0.86, 2.2, 0.24, 0.42); put(body, "box", L.trim, 0, 0.99, 0.66, 2.1, 0.05, 0.06); put(body, "box", K, 0, 0.92, 0.55, 0.34, 0.34, 0.1, -0.6); put(body, "box", "#BFE3FF", 0, 0.95, 0.51, 0.26, 0.24, 0.02, -0.6, 0, 0, 1);
  put(body, "box", K, 0.54, 1.32, 0.727, 0.54, 0.24, 0.08, -0.15); put(body, "dial", "#FFFFFF", 0.54, 1.335, 0.675, 0.44, 0.18, 1, -0.15, Math.PI);
  const wheel = joint(body, 0.54, 1.2, 0.42); wheel.rotation.x = -0.42; const helm = joint(wheel); for (const r of [0, Math.PI]) put(helm, "arc", D, 0, 0, 0, 0.21, 0.19, 0.16, 0, 0, r); put(helm, "box", D, 0, 0, 0, 0.4, 0.06, 0.03); put(helm, "ball", L.brake, 0, 0, 0.0, 0.05, 0.05, 0.035);
  const wheels = [1, -1].flatMap((k) => AXLES.map((w) => { const j = joint(g, k * (w.z > 0 ? 1.26 : 1.29), w.r, w.z), r = joint(j), f = k > 0 ? 0 : Math.PI, wd = w.z > 0 ? 1.0 : 1.18; put(r, "xtyre", "#17191B", 0, 0, 0, wd, w.r, w.r); put(r, "xrim", L.rim, 0, 0, 0, wd, w.r, w.r, 0, f); put(r, "rod", "#6D747B", k * 0.08, 0, 0, w.r * 0.58, 0.05, w.r * 0.58, 0, 0, Math.PI / 2); put(j, "box", L.brake, k * 0.12, 0.05, w.r * -0.5, 0.09, 0.3, 0.13); return { j, r, w }; }));
  const seat = joint(body, 0.54, 0.38, -0.42), side = joint(body, -0.54, 0.38, -0.42);
  const drive = (d, turn = 0, v = 0, lean = 0, dip = 0, t = 0) => { for (const q of wheels) { q.r.rotation.x = d / q.w.r; q.j.rotation.y = q.w.z > 0 ? turn : 0; } helm.rotation.z = -turn * 2.6; body.rotation.set(dip, 0, lean); body.position.y = v > 0.3 ? 0.006 * s(t * 17) : 0; };
  const open = (l, r = l) => { doors.forEach(({ j, k }) => { const e = k > 0 ? l : r; j.rotation.set(1.15 * e, 0, k * -0.12 * e, "ZXY"); }); };
  const lift = (k) => { fin.position.set(0, mix(1.27, 1.66, k), mix(-3.0, -3.12, k)); fin.rotation.x = 0.16 * k; };
  open(0); lift(0);
  for (const [x, , z] of DOWN) { put(body, "rod", L.rim, x * 0.86, 0.2, z, 0.17, 0.12, 0.17); put(body, "rod", "#050506", x * 0.86, 0.135, z, 0.115, 0.02, 0.115); }
  for (const k of [-1, 1]) for (const z of SIDES) put(body, "rod", L.rim, k * 1.42, 0.42, z, 0.08, 0.1, 0.08, 0, 0, Math.PI / 2);
  const fly = (y = 0, roll = 0, pitch = 0, down = 0, hang = 0) => { air.position.y = MID + y; air.rotation.set(pitch, 0, roll); shade.scale.setScalar(Math.max(0.55, 1 - y * 0.07)); body.position.y -= down; for (const q of wheels) q.j.position.y = q.w.r - hang; };
  return { group: base, body, fly, parts, seat, side, drive, open, lift };
}
