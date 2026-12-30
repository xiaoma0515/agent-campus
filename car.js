
import * as THREE from "./three-188c.min.js";
import { MORE, rim, SKINS } from "./map3d.js";
const TAU = Math.PI * 2, s = Math.sin, c = Math.cos, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k;
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), A = new THREE.Vector3(), B = new THREE.Vector3();
const joint = (to, x = 0, y = 0, z = 0) => { const j = new THREE.Object3D(); j.position.set(x, y, z); to?.add(j); return j; };
const curve = (l) => (z) => {
  let i = 0; while (i < l.length - 2 && l[i + 1][0] < z) i++;
  const [a, b] = [l[i], l[i + 1]], k = clamp((z - a[0]) / (b[0] - a[0]), 0, 1), m0 = i ? (b[1] - l[i - 1][1]) / (b[0] - l[i - 1][0]) : (b[1] - a[1]) / (b[0] - a[0]), m1 = i < l.length - 2 ? (l[i + 2][1] - a[1]) / (l[i + 2][0] - a[0]) : (b[1] - a[1]) / (b[0] - a[0]), h = b[0] - a[0], k2 = k * k, k3 = k2 * k;
  return (2 * k3 - 3 * k2 + 1) * a[1] + (k3 - 2 * k2 + k) * h * m0 + (3 * k2 - 2 * k3) * b[1] + (k3 - k2) * h * m1;
};
const FRONT = 1.98, REAR = -1.72, WHEEL = 0.55, ARCH = 0.635, LOW = 0.27, SEATS = [-1.2, 0.98];
const wide = curve([[-3.42, 1.0], [-3.34, 1.16], [-3.1, 1.33], [-2.6, 1.48], [-1.72, 1.56], [-0.7, 1.46], [0.3, 1.41], [1.2, 1.43], [1.98, 1.48], [2.6, 1.42], [3.0, 1.31], [3.25, 1.14], [3.38, 0.96], [3.44, 0.8]]);
const crest = curve([[-3.42, 0.95], [-3.34, 1.02], [-3.1, 1.12], [-2.6, 1.28], [-1.72, 1.43], [-0.9, 1.38], [0, 1.32], [0.98, 1.31], [1.5, 1.3], [1.98, 1.27], [2.45, 1.19], [2.85, 1.05], [3.15, 0.9], [3.34, 0.77], [3.44, 0.66]]);
const middle = curve([[-3.42, 0.97], [-3.34, 1.06], [-3.1, 1.17], [-2.6, 1.31], [-1.9, 1.45], [-1.2, 1.5], [0, 1.45], [0.98, 1.37], [1.5, 1.24], [2.0, 1.1], [2.5, 0.99], [2.9, 0.89], [3.2, 0.79], [3.35, 0.72], [3.44, 0.66]]);
const inset = curve([[-3.42, 0.8], [-2.4, 0.78], [-1.72, 0.79], [-1.1, 0.88], [0, 0.89], [0.98, 0.86], [1.5, 0.76], [2.1, 0.73], [3.44, 0.72]]);
const lip = (z) => wide(z) * inset(z) - 0.05;
const under = (z) => [FRONT, REAR].reduce((y, w) => { const d = Math.abs(z - w); return d < ARCH ? Math.max(y, WHEEL + Math.sqrt(ARCH * ARCH - d * d)) : y; }, LOW + 0.1 * Math.max(0, Math.abs(z) - 3) / 0.4);
const spline = (p, n) => { const out = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], q = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t; out.push([0, 1].map((k) => 0.5 * (2 * b[k] + (q[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * q[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * q[k] + d[k]) * t3))); } } out.push(p.at(-1)); return out; };
const net = () => { const pos = [], idx = []; return { pos, idx, v: (x, y, z) => pos.push(x, y, z) / 3 - 1, quad: (a, b, d, e) => idx.push(a, b, d, a, d, e), done() { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setIndex(idx); g.computeVertexNormals(); return g; } }; };
const zs = (() => { const l = new Set(); for (let i = 0; i <= 60; i++) l.add(-3.42 + 6.86 * i / 60); for (const w of [FRONT, REAR]) for (let i = 0; i <= 16; i++) l.add(w - ARCH * c(i / 16 * Math.PI)); for (const w of [FRONT, REAR]) for (const k of [-1, 1]) l.add(w + k * (ARCH + 0.004)); for (const z of SEATS) l.add(z); for (const k of [-3.41, -3.38, 3.4, 3.43]) l.add(k); return [...l].sort((a, b) => a - b).filter((z, i, a) => !i || z - a[i - 1] > 0.0015); })();
const N = 5, LIP = 5 * N;
const ring = (z) => {
  const w = wide(z), y0 = under(z), h = crest(z), m = middle(z), x = w * inset(z), u = Math.min(1, (h - y0) / 0.5), L = lip(z);
  return spline([[w - 0.06, y0], [w - 0.005, mix(y0, h, 0.22)], [w, mix(y0, h, 0.5)], [w - 0.035 * u, mix(y0, h, 0.8)], [mix(x, w, 0.45), h - 0.035 * u], [L, h], [L * 0.62, mix(h, m, 0.72)], [0, m]], N);
};
function shell() {
  const g = net(), rows = zs.map((z) => ring(z).map(([x, y]) => [g.v(x, y, z), g.v(-x, y, z)])), n = rows[0].length;
  for (let i = 0; i + 1 < zs.length; i++) {
    const seat = zs[i] >= SEATS[0] - 1e-6 && zs[i + 1] <= SEATS[1] + 1e-6;
    for (let j = 0; j + 1 < n; j++) { if (seat && j >= LIP) continue; const a = rows[i], b = rows[i + 1]; g.quad(a[j][0], a[j + 1][0], b[j + 1][0], b[j][0]); g.quad(a[j][1], b[j][1], b[j + 1][1], a[j + 1][1]); }
  }
  for (const [r, k] of [[rows[0], 0], [rows.at(-1), 1]]) for (let j = 0; j + 1 < n; j++) k ? g.quad(r[j][0], r[j + 1][0], r[j + 1][1], r[j][1]) : g.quad(r[j][0], r[j][1], r[j + 1][1], r[j + 1][0]);
  return g.done();
}
function belly() {
  const g = net(), rows = zs.map((z) => { const w = wide(z) - 0.06, y = under(z); return [g.v(w, y, z), g.v(w * 0.62, y, z), g.v(w * 0.62, LOW, z), g.v(-w * 0.62, LOW, z), g.v(-w * 0.62, y, z), g.v(-w, y, z)]; });
  for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j < 5; j++) g.quad(rows[i][j], rows[i + 1][j], rows[i + 1][j + 1], rows[i][j + 1]);
  return g.done();
}
function tub() {
  const g = net(), y = 0.42, l = zs.filter((z) => z >= SEATS[0] - 1e-6 && z <= SEATS[1] + 1e-6), side = (k) => l.map((z) => { const x = lip(z), h = crest(z); return [g.v(k * x, h, z), g.v(k * (x - 0.07), h - 0.07, z), g.v(k * (x - 0.1), y, z)]; }), R = side(1), L = side(-1);
  for (let i = 0; i + 1 < l.length; i++) { for (const j of [0, 1]) { g.quad(R[i][j], R[i + 1][j], R[i + 1][j + 1], R[i][j + 1]); g.quad(L[i][j], L[i][j + 1], L[i + 1][j + 1], L[i + 1][j]); } g.quad(R[i][2], R[i + 1][2], L[i + 1][2], L[i][2]); }
  for (const [i, z] of [[0, SEATS[0]], [l.length - 1, SEATS[1]]]) { const p = ring(z).slice(LIP); for (let j = 0; j + 1 < p.length; j++) for (const k of [1, -1]) { const q = [p[j], p[j + 1]]; g.quad(g.v(k * q[0][0], q[0][1], z), g.v(k * q[1][0], q[1][1], z), g.v(k * q[1][0], y, z), g.v(k * q[0][0], y, z)); } }
  return g.done();
}
const pane = (u, v) => { const x = u * mix(1.17, 0.95, v); return [x, mix(1.33, 2.06, v), mix(1.08, 0.3, v) - 0.2 * u * u + 0.1 * (1 - v) * (1 - u * u)]; };
function glass() { const g = net(), r = Array.from({ length: 7 }, (_, j) => Array.from({ length: 13 }, (_, i) => g.v(...pane(i / 6 - 1, j / 6)))); for (let j = 0; j < 6; j++) for (let i = 0; i < 12; i++) g.quad(r[j][i], r[j][i + 1], r[j + 1][i + 1], r[j + 1][i]); return g.done(); }
function tube(pts, r) {
  const g = net(), K = 8, rows = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], t = A.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize().clone(), n = B.set(0, 0, 1).cross(t).normalize().clone(), m = t.clone().cross(n); return Array.from({ length: K }, (_, j) => { const u = j / K * TAU; return g.v(...[0, 1, 2].map((q) => p[q] + r * (c(u) * n.getComponent(q) + s(u) * m.getComponent(q)))); }); });
  for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j < K; j++) g.quad(rows[i][j], rows[i][(j + 1) % K], rows[i + 1][(j + 1) % K], rows[i + 1][j]);
  return g.done();
}
const frame = () => tube([...Array.from({ length: 7 }, (_, i) => pane(-1, i / 6)), ...Array.from({ length: 11 }, (_, i) => pane((i + 1) / 6 - 1, 1)), ...Array.from({ length: 7 }, (_, i) => pane(1, 1 - i / 6))], 0.045);
function strip(z0, z1, f0, f1, out) { const g = net(), n = 16, at = (z, f) => { const l = ring(z), y0 = under(z), y = mix(y0, crest(z), f); let i = 1; while (i < LIP && l[i][1] < y) i++; const k = clamp((y - l[i - 1][1]) / (l[i][1] - l[i - 1][1] || 1), 0, 1); return [mix(l[i - 1][0], l[i][0], k) + out, y]; }; for (const k of [1, -1]) { let p; for (let i = 0; i <= n; i++) { const z = mix(z0, z1, i / n), l = [0, 0.5, 1].map((u) => { const [x, y] = at(z, mix(f0, f1, u)); return g.v(k * x, y, z); }); if (p) for (const j of [0, 1]) k > 0 ? g.quad(p[j], p[j + 1], l[j + 1], l[j]) : g.quad(p[j], l[j], l[j + 1], p[j + 1]); p = l; } } return g.done(); }
function wrapped(end, z1, y0, y1, out, from = 0, to = 1) {
  const g = net(), pts = []; const at = (z, y) => { const l = ring(z); let i = 1; while (i < l.length - 1 && l[i][1] < y) i++; const k = clamp((y - l[i - 1][1]) / (l[i][1] - l[i - 1][1] || 1), 0, 1); return mix(l[i - 1][0], l[i][0], k); }, dir = Math.sign(end);
  const row = (y) => { const l = []; for (let i = 0; i <= 23; i++) { const z = mix(z1, end, s(i / 23 * Math.PI / 2)); l.push([at(z, y), z]); } return [...l, ...l.map(([x, z]) => [-x, z]).reverse()].map(([x, z]) => [x * (1 + out / 1.4), y, z + dir * out]); }, a = row(y0), b = row(y1);
  const u = a.map((p) => g.v(...p)), v = b.map((p) => g.v(...p)); const n = 23, ok = (i) => { const k = (i <= n ? i : 2 * n + 1 - i) / n; return k >= from - 1e-6 && k <= to + 1e-6; }; for (let i = 0; i + 1 < u.length; i++) if (ok(i) && ok(i + 1)) dir > 0 ? g.quad(u[i], v[i], v[i + 1], u[i + 1]) : g.quad(u[i], u[i + 1], v[i + 1], v[i]); return g.done();
}
function tyre() { const g = net(), K = 28, prof = [[-0.19, 0.4], [-0.2, 0.5], [-0.15, WHEEL], [0.15, WHEEL], [0.2, 0.5], [0.19, 0.4], [0.12, 0.39]], r = Array.from({ length: K }, (_, i) => prof.map(([x, q]) => g.v(x, q * c(i / K * TAU), q * s(i / K * TAU)))); for (let i = 0; i < K; i++) for (let j = 0; j + 1 < prof.length; j++) g.quad(r[i][j], r[(i + 1) % K][j], r[(i + 1) % K][j + 1], r[i][j + 1]); return g.done(); }
const shadowShape = () => { const p = new THREE.Shape(), l = []; for (const z of zs) l.push([wide(z) * 0.98, z]); p.moveTo(l[0][0], l[0][1]); for (const [x, z] of l) p.lineTo(x, z); for (const [x, z] of l.reverse()) p.lineTo(-x, z); const g = new THREE.ShapeGeometry(p); g.rotateX(Math.PI / 2); return g; };
export const write = (w, h, draw) => { const e = document.createElement("canvas"); e.width = w; e.height = h; draw(e.getContext("2d")); const t = new THREE.CanvasTexture(e); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
let gauge = null, shown = "";
export function speedo(v) {
  const n = String(Math.round(Math.abs(v) * 3.6)), key = `${n} ${document.fonts?.check("600 92px 'Mat Sign'")}`; if (!gauge || key === shown) return; shown = key;
  const x = gauge.image.getContext("2d"), num = "600 92px 'Mat Sign', 'Arial Narrow', sans-serif", unit = "600 40px 'Mat Sign', 'Arial Narrow', sans-serif"; x.fillStyle = "#0E141B"; x.fillRect(0, 0, 256, 106); x.textBaseline = "alphabetic"; x.textAlign = "left";
  x.font = unit; const u = x.measureText("km/h").width; x.font = num; const w = x.measureText(n).width, at = (256 - w - 12 - u) / 2; x.fillStyle = "#FFFFFF"; x.fillText(n, at, 86); x.font = unit; x.fillStyle = "#AAB6C4"; x.fillText("km/h", at + w + 12, 86); gauge.needsUpdate = true;
}
let built = false;
export function build() {
  if (built) return; built = true;
  const both = { side: THREE.DoubleSide }, paint = new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 0.75, ...both }), dull = new THREE.MeshLambertMaterial(both), clear = new THREE.MeshLambertMaterial({ transparent: true, opacity: 0.22, depthWrite: false, ...both }), dark = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.3, depthWrite: false, ...both });
  const add = (k, g, m) => { MORE[k] = g; SKINS[k] = m; };
  add("shell", shell(), paint); add("belly", belly(), dull); add("tub", tub(), dull); add("pane", glass(), clear); add("frame", frame(), dull); add("tyre", tyre(), dull); add("cshade", shadowShape(), dark); add("rod", new THREE.CylinderGeometry(1, 1, 1, 22), dull);
  add("sill", strip(-1.05, 1.32, 0, 0.13, 0.012), dull); add("doorF", strip(1.06, 1.085, 0.13, 0.97, 0.014), dull); add("doorB", strip(-0.86, -0.835, 0.13, 0.97, 0.014), dull);
  add("tail", wrapped(-3.42, -2.86, 0.82, 0.905, 0.03), dull); add("bump", wrapped(-3.42, -2.7, 0.3, 0.5, 0.01), dull); add("chin", wrapped(3.44, 2.7, 0.34, 0.41, 0.016), dull); add("gill", wrapped(3.44, 2.85, 0.44, 0.6, 0.014, 0.12, 0.62), dull); add("lamp", wrapped(3.44, 2.85, 0.625, 0.655, 0.022, 0.14, 0.6), dull); add("mouth", wrapped(3.44, 2.85, 0.44, 0.53, 0.014, 0.74, 1), dull);
  const plate = write(256, 64, (x) => { x.fillStyle = "#FFFFFF"; x.fillRect(0, 0, 256, 64); x.fillStyle = "#2B4C9B"; x.fillRect(0, 0, 26, 64); x.fillStyle = "#15181C"; x.font = "700 52px 'Barlow Semi Condensed', Barlow, 'DIN Condensed', sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("MARCEL", 141, 35); }), name = write(512, 64, (x) => { x.font = "800 50px Arial, sans-serif"; x.fillStyle = "#FFFFFF"; x.textBaseline = "middle"; "MARCEL".split("").forEach((q, i) => { x.textAlign = "center"; x.fillText(q, 40 + i * 72, 34); }); });
  add("plate", new THREE.PlaneGeometry(1, 1), new THREE.MeshLambertMaterial({ map: plate })); add("script", new THREE.PlaneGeometry(1, 1), new THREE.MeshLambertMaterial({ map: name, transparent: true }));
  gauge = write(256, 106, () => {}); add("dial", new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: gauge })); speedo(0);
}
const RED = "#D8080C", TAN = "#8A4F2D";
export const DOWN = [[1.12, 0.3, 2.5], [-1.12, 0.3, 2.5], [1.18, 0.3, -2.55], [-1.18, 0.3, -2.55]], SIDES = [1.2, -1.2];
const MID = 0.8;
export function makeCar(color = RED, trim = TAN) {
  build();
  const base = joint(null), shade = joint(base), air = joint(base, 0, MID), g = joint(air, 0, -MID), body = joint(g), parts = [], put = (to, mesh, q, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0, fine = 0) => { const p = { mesh, to, fine, color: new THREE.Color(q), m: M.clone().compose(A.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), B.set(sx, sy, sz)) }; parts.push(p); return p; };
  const K = "#17191C", G = "#2A2E33", S = "#C6CBD0", D = "#0D0F11"; put(body, "shell", color);
  base.rotation.order = air.rotation.order = "YXZ"; put(shade, "cshade", "#000", 0, 0.05, 0); put(body, "belly", "#22262B"); put(body, "tub", K); put(body, "frame", K); put(body, "pane", "#CFE4EE"); put(body, "sill", K); put(body, "doorF", G, 0, 0, 0, 1, 1, 1, 0, 0, 0, 1); put(body, "doorB", G, 0, 0, 0, 1, 1, 1, 0, 0, 0, 1);
  for (const k of [-1, 1]) {
    const lamp = joint(body, k * 0.99, 1.0, 2.72); lamp.rotation.set(-0.72, k * 0.3, 0, "YXZ"); put(lamp, "ball", "#E9F0F4", 0, 0, 0, 0.235, 0.255, 0.15); for (const q of [0, Math.PI]) put(lamp, "arc", G, 0, 0, 0.012, 0.225, 0.245, 0.09, 0, 0, q);
    put(lamp, "ball", "#B9C7D1", 0, 0, 0.055, 0.15, 0.165, 0.105); put(lamp, "ball", "#FFFFFF", 0, 0, 0.08, 0.09, 0.1, 0.085);
    put(body, "cube", G, k * 0.55, 1.145, 1.98, 0.012, 0.012, 1.55, 0.235, k * -0.1, 0, 1);
    put(body, "box", G, k * 1.33, 1.42, 0.62, 0.26, 0.05, 0.07); put(body, "ball", color, k * 1.53, 1.5, 0.62, 0.16, 0.11, 0.1); put(body, "ball", "#AFC3CF", k * 1.53, 1.5, 0.585, 0.135, 0.088, 0.075);
    put(body, "box", S, k * 1.45, 1.11, -0.5, 0.03, 0.05, 0.3, 0, 0, 0, 1);
    put(body, "rod", S, k * 0.52, 0.34, -3.4, 0.1, 0.16, 0.1, Math.PI / 2); put(body, "rod", D, k * 0.52, 0.34, -3.44, 0.078, 0.12, 0.078, Math.PI / 2);
  }
  put(body, "chin", D); put(body, "gill", D); put(body, "mouth", D); put(body, "lamp", "#FFFFFF"); put(body, "plate", "#FFFFFF", 0, 0.585, 3.475, 0.66, 0.165, 1);
  put(body, "tail", "#E0161B"); put(body, "bump", D); put(body, "script", "#D5DADF", 0, 0.755, -3.44, 0.98, 0.125, 1, 0, Math.PI); put(body, "plate", "#FFFFFF", 0, 0.6, -3.44, 0.62, 0.15, 1, 0, Math.PI);
  for (let i = 0; i < 9; i++) put(body, "box", D, (i - 4) * 0.13, 1.305, -2.6, 0.05, 0.05, 0.62, -0.21); put(body, "box", G, 0, 1.475, -1.52, 1.95, 0.1, 0.58, -0.09);
  for (const k of [-1, 1]) { const x = k * 0.54; put(body, "box", trim, x, 0.5, -0.32, 0.86, 0.24, 0.92); put(body, "box", trim, x, 0.98, -0.86, 0.86, 1.02, 0.24, -0.2); put(body, "box", trim, x, 1.6, -0.98, 0.42, 0.3, 0.17, -0.2); put(body, "box", "#6E3C20", x, 1.02, -0.725, 0.5, 0.74, 0.05, -0.2, 0, 0, 1); }
  put(body, "box", G, 0, 0.56, 0, 0.2, 0.32, 1.7); put(body, "box", K, 0, 1.2, 0.86, 2.12, 0.3, 0.46); put(body, "box", trim, 0, 1.04, 0.68, 2.08, 0.1, 0.14); for (const x of [-0.05, 0.54]) put(body, "box", "#BFE3FF", x, 1.27, 0.632, 0.34, 0.14, 0.02, -0.15, 0, 0, 1);
  put(body, "box", K, 0.54, 1.42, 0.727, 0.54, 0.26, 0.1, -0.15); put(body, "dial", "#FFFFFF", 0.54, 1.435, 0.663, 0.44, 0.18, 1, -0.15, Math.PI);
  const wheel = joint(body, 0.54, 1.2, 0.42); wheel.rotation.x = -0.42; const helm = joint(wheel); for (const r of [0, Math.PI]) put(helm, "arc", D, 0, 0, 0, 0.21, 0.21, 0.16, 0, 0, r); put(helm, "box", D, 0, 0, 0, 0.4, 0.05, 0.03); put(helm, "ball", G, 0, 0, 0, 0.075, 0.075, 0.04);
  const wheels = [[1, FRONT], [-1, FRONT], [1, REAR], [-1, REAR]].map(([k, z]) => {
    const j = joint(g, k * 1.27, WHEEL, z), r = joint(j); put(r, "tyre", "#1B1D20", 0, 0, 0, 1.15); put(r, "rod", "#3A3F45", k * 0.06, 0, 0, 0.4, 0.2, 0.4, 0, 0, Math.PI / 2); put(j, "box", "#D8B11E", k * 0.17, 0.0, -0.24, 0.05, 0.24, 0.12);
    for (let i = 0; i < 5; i++) for (const q of [-0.11, 0.11]) { const a = i / 5 * TAU + q; put(r, "box", S, k * 0.2, 0.22 * c(a), 0.22 * s(a), 0.045, 0.37, 0.055, a); } put(r, "rod", S, k * 0.2, 0, 0, 0.09, 0.06, 0.09, 0, 0, Math.PI / 2);
    for (const q of [0, Math.PI]) put(r, "arc", S, k * 0.19, 0, 0, 0.385, 0.385, 0.12, q, Math.PI / 2, 0); return { j, r, front: z > 0 };
  });
  for (const [x, , z] of DOWN) { put(body, "rod", "#D5DADF", x * 0.86, 0.27, z, 0.17, 0.12, 0.17); put(body, "rod", D, x * 0.86, 0.205, z, 0.115, 0.02, 0.115); }
  put(body, "box", "#4A515A", 0, 0.25, 0.1, 1.1, 0.06, 3.2); put(body, "box", "#7B848D", 0, 0.24, -2.3, 1.3, 0.1, 0.8);
  for (const k of [-1, 1]) { put(body, "box", "#7C848C", k * 0.32, 0.22, -0.4, 0.09, 0.06, 3); for (const z of SIDES) put(body, "rod", "#8C949C", k * 1.42, 0.5, z, 0.09, 0.1, 0.09, 0, 0, Math.PI / 2); }
  const seat = joint(body, 0.54, 0.38, -0.42), side = joint(body, -0.54, 0.38, -0.42);
  const fly = (y = 0, roll = 0, pitch = 0, down = 0, hang = 0) => { air.position.y = MID + y; air.rotation.set(pitch, 0, roll); shade.scale.setScalar(Math.max(0.55, 1 - y * 0.07)); body.position.y -= down; for (const w of wheels) w.j.position.y = WHEEL - hang; };
  const drive = (d, turn = 0, v = 0, lean = 0, dip = 0, t = 0) => { for (const w of wheels) { w.r.rotation.x = d / WHEEL; w.j.rotation.y = w.front ? turn : 0; } helm.rotation.z = -turn * 2.6; body.rotation.set(dip, 0, lean); body.position.y = v > 0.3 ? 0.006 * s(t * 17) : 0; };
  return { group: base, body, parts, seat, side, drive, fly };
}
export const EASY = 3.6;
const STEP = 1, SIDE = 2.1, TIGHT = 4.2, BACK = 10;
const SWEEP = [[-2.7, 1.55], [-1.4, 1.67], [0, 1.6], [1.4, 1.67], [2.6, 1.46]];
export const BASE = FRONT - REAR, AXLE = REAR, NOSE = 3.44;
export const spots = (q, thin = 0) => SWEEP.map(([u, r]) => ({ x: q.x + s(q.ry) * u, z: q.z + c(q.ry) * u, r: r - thin }));
export const bump = (map, x, z) => [map.marcel, map.mine].map((v) => v?.hull(x, z)).filter(Boolean).reduce((a, b) => (a && a.d <= b.d ? a : b), null);
const HULL = [2.88, 1, 0.56];
export function hull(q, x, z) {
  const S = s(q.ry), C = c(q.ry), u = (x - q.x) * S + (z - q.z) * C, v = (x - q.x) * C - (z - q.z) * S, a = Math.abs(u) - HULL[0], b = Math.abs(v) - HULL[1], out = Math.hypot(Math.max(a, 0), Math.max(b, 0));
  const nu = Math.sign(u) * (out ? Math.max(a, 0) / out : +(a > b)), nv = Math.sign(v) * (out ? Math.max(b, 0) / out : +(a <= b));
  return { d: out + Math.min(Math.max(a, b), 0) - HULL[2], nx: S * nu + C * nv, nz: C * nu - S * nv };
}
export function roll(q, d, bend) {
  const m = q.ry + bend * d / 2, ry = q.ry + bend * d;
  return { x: q.x + s(q.ry) * AXLE + s(m) * d - s(ry) * AXLE, z: q.z + c(q.ry) * AXLE + c(m) * d - c(ry) * AXLE, ry, bend };
}
export const openRoad = (land) => (land.wild ? land.wild.road ||= new Road(land.wild, true) : null);
export function lie(g, q, k = 1) { const y = (u) => { const x = q.x + s(q.ry) * u, z = q.z + c(q.ry) * u; return g.lawn?.(x, z) ? g.level(x, z, true) : 0; }, a = y(BASE / 2), b = y(-BASE / 2); return [(a + b) / 2, Math.atan2(b - a, BASE) * k]; }
export function ride(o, dt) {
  if (!o.auto) return; const f = o.hop, up = f?.y > 0.3, [here, lean] = o.rest(), y = up && f.s > 1.8 ? Math.max(here - Math.max(0, f.y - 0.8), o.rest(f.spot)[0]) : here, tip = up ? 0 : lean, slow = up && y < (o.low || 0) ? (f.s < 1.8 ? 0.8 : 0.3) : 0.12, to = (a, b, k = 1 - Math.exp(-dt / 0.12)) => (Math.abs(b - a) < 0.002 ? b : a + (b - a) * k);
  o.low = to(o.low || 0, y, 1 - Math.exp(-dt / slow)); o.tip = to(o.tip || 0, tip);
}
export class Road {
  constructor(land, free = false) {
    this.shun = [];
    const { nx, nz, far } = land, d = this.d = new Float32Array(nx * nz).fill(1e9), by = new Int32Array(nx * nz).fill(-1), Z = land.at(1)[0] - land.at(0)[0]; this.land = land;
    for (let i = 0; i < d.length; i++) if (!(far[i] > 0.05) || land.inside[i]) { d[i] = 0; by[i] = i; }
    const near = (k, i, j, e) => { const o = by[e]; if (o < 0) return; const u = i - o % nx, v = j - Math.floor(o / nx), L = u * u + v * v; if (L < d[k]) { d[k] = L; by[k] = o; } };
    for (let j = 1; j < nz - 1; j++) { const r = j * nx; for (let i = 1; i < nx - 1; i++) { const k = r + i; if (d[k]) { near(k, i, j, k - 1); near(k, i, j, k - nx); near(k, i, j, k - nx - 1); near(k, i, j, k - nx + 1); } } for (let i = nx - 2; i; i--) if (d[r + i]) near(r + i, i, j, r + i + 1); }
    for (let j = nz - 2; j; j--) { const r = j * nx; for (let i = nx - 2; i; i--) { const k = r + i; if (d[k]) { near(k, i, j, k + 1); near(k, i, j, k + nx); near(k, i, j, k + nx + 1); near(k, i, j, k + nx - 1); } } for (let i = 1; i < nx - 1; i++) if (d[r + i]) near(r + i, i, j, r + i - 1); }
    for (let i = 0; i < d.length; i++) d[i] = Math.min(99, Math.sqrt(d[i]) * Z);
    const n = this.n = Math.floor(nx * Z / STEP), m = Math.floor(nz * Z / STEP), part = this.part = new Uint8Array(n * m), room = this.room = new Float32Array(n * m), sizes = [0];
    for (let q = 0; q < n * m; q++) room[q] = this.gap(...this.at(q));
    for (let q = 0; q < n * m; q++) if (!part[q] && room[q] >= SIDE) {
      const id = Math.min(255, sizes.length), l = [q]; let c = 0; part[q] = id;
      while (l.length) { const k = l.pop(); c++; for (const e of [k - 1, k + 1, k - n, k + n]) if (room[e] >= SIDE && !part[e]) { part[e] = id; l.push(e); } }
      if (id < 255) sizes[id] = c;
    }
    const main = this.main = sizes.indexOf(Math.max(...sizes)); this.cells = []; if (main) part.forEach((p, q) => { if (p === main) this.cells.push(q); });
    if (!free) this.berths = this.cells.map((q) => this.berth(q)).filter(Boolean);
  }
  at(q) { return [this.land.x + (q % this.n + 0.5) * STEP, this.land.z + (Math.floor(q / this.n) + 0.5) * STEP]; }
  gap(x, z) { const { land: g } = this, k = g.cell(x, z), far = g.grass ? Math.max(0, rim(g.P, x, z)) : k < 0 ? 0 : 99; return this.shy(x, z, k < 0 ? far : Math.min(far, this.d[k])); }
  shy(x, z, d) { for (const e of this.shun) { const v = Math.hypot(x - e.x, z - e.z) - e.r; if (v < d) d = Math.max(0, v); } return d; }
  snap(x, z) { let b = -1, e = 1e9; for (const q of this.cells) { const [u, v] = this.at(q), d = (u - x) ** 2 + (v - z) ** 2; if (d < e) { e = d; b = q; } } return e < 16 ? b : -1; }
  clear(a, b, least) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / 0.4); for (let i = 0; i <= n; i++) if (this.gap(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) < least) return false; return true; }
  fits(x, z, ry, spare = 0) { return SWEEP.every(([u, r]) => this.gap(x + s(ry) * u, z + c(ry) * u) >= r + spare); }
  soft(x, z) { const { d, land: g } = this, Z = 0.2, u = clamp((x - g.x) / Z - 0.5, 0, g.nx - 2), v = clamp((z - g.z) / Z - 0.5, 0, g.nz - 2), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * g.nx + i, e = (d[k] * (1 - a) + d[k + 1] * a) * (1 - b) + (d[k + g.nx] * (1 - a) + d[k + g.nx + 1] * a) * b; return this.shy(x, z, g.grass ? Math.min(e, rim(g.P, x, z)) : e); }
  slack({ x, z, ry }) { let e = 99; for (const [u, r] of SWEEP) e = Math.min(e, this.soft(x + s(ry) * u, z + c(ry) * u) - r); return e; }
  push(q) {
    let { x, z, ry } = q;
    for (let n = 0; n < 5; n++) {
      let hit = false;
      for (const [u, r] of SWEEP) {
        const S = s(ry), C = c(ry), a = x + S * u, b = z + C * u, e = r - this.soft(a, b); if (e <= 0) continue;
        const gx = this.soft(a + 0.15, b) - this.soft(a - 0.15, b), gz = this.soft(a, b + 0.15) - this.soft(a, b - 0.15), g = Math.hypot(gx, gz); if (!g) continue;
        hit = true; x += gx / g * (e + 0.003); z += gz / g * (e + 0.003); ry += (gx * C - gz * S) / g * e * u / (u * u + 2);
      }
      if (!hit) break;
    }
    return { ...q, x, z, ry };
  }
  loosen(q, step) {
    const S = s(q.ry), C = c(q.ry); let best = null, most = this.slack(q) + 1e-6;
    for (const u of [0, 1, -1]) for (const v of [0, 1, -1]) for (const a of [0, 1, -1]) { const p = { x: q.x + (S * u + C * v) * step, z: q.z + (C * u - S * v) * step, ry: q.ry + a * step / 2.7 }, e = this.slack(p); if (e > most) { most = e; best = p; } }
    return best;
  }
  nudge(q) { for (let r = 0; r <= 10; r += 0.5) for (let i = 0; i < (r ? 16 : 1); i++) for (const a of [0, 0.3, -0.3, 0.8, -0.8]) { const p = { x: q.x + r * s(i * TAU / 16), z: q.z + r * c(i * TAU / 16), ry: q.ry + a }; if (this.part[this.cellAt(p.x, p.z)] === this.main && this.main && this.slack(p) > 0.05) return p; } return null; }
  linked(x, z) { const { land: g, n } = this, i = Math.floor((x - g.x) / STEP), j = Math.floor((z - g.z) / STEP), k = i >= 0 && j >= 0 && i < n && j * n < this.part.length ? this.part[j * n + i] : -1; return k < 0 ? !!g.grass && g.open(x, z) : k === this.main; }
  cellAt(x, z) { return Math.floor((z - this.land.z) / STEP) * this.n + Math.floor((x - this.land.x) / STEP); }
  ahead(q) { const S = s(q.ry), C = c(q.ry), a = [q.x + S * AXLE, q.z + C * AXLE]; return this.part[this.cellAt(q.x, q.z)] === this.main && this.clear(a, [a[0] + S * 11, a[1] + C * 11], 1.9); }
  *unpark(q, rnd, turn = 0, who = null) {
    const L = 0.8, K = 1 / 4.8, low = Math.min(0, this.slack(q)) - 0.02, id = (p) => `${Math.round(p.x / 0.5)},${Math.round(p.z / 0.5)},${((Math.round(p.ry / TAU * 32) % 32) + 32) % 32}`, best = new Map([[id(q), 0]]), wait = [[{ ...q, gear: 0, from: null }]], bad = [];
    let goal = null, seen = 0;
    for (let n = 0; n < wait.length && !goal && seen < 16000; n++) for (const p of wait[n] || []) {
      if (best.get(id(p)) < n) continue; if (++seen % 300 === 0) yield;
      if (p.from && this.ahead(p) && Math.abs(Math.atan2(s(p.ry - q.ry), c(p.ry - q.ry))) >= turn && this.slack(p) > 0.1 && !bad.some((e) => Math.hypot(e.x - p.x, e.z - p.z) < 2.5 && c(e.ry - p.ry) > 0.8)) { if (yield* this.leaves(p, rnd)) { goal = p; break; } bad.push(p); if (bad.length > 14) return null; }
      for (const gear of [1, -1]) for (const bend of [0, K, -K]) {
        const e = { ...roll(p, L * gear, bend), gear, from: p }; if (this.slack(e) < low || this.slack(roll(p, L * gear / 2, bend)) < low || who && hull(e, who.x, who.z).d < Math.min(0.45, hull(p, who.x, who.z).d)) continue;
        const v = n + 4 + (gear < 0) + (p.gear && p.gear !== gear ? 8 : 0), k = id(e); if (v < (best.get(k) ?? Infinity)) { best.set(k, v); (wait[v] ||= []).push(e); }
      }
    }
    if (!goal) return null;
    const out = []; for (let p = goal; p.from; p = p.from) for (let i = 8; i; i--) out.unshift({ ...roll(p.from, p.gear * L * i / 8, p.bend), gear: p.gear }); return out;
  }
  *route(from, to, behind, beyond) {
    const { n, room, part, main } = this, a = this.snap(...from), z = this.snap(...to); if (a < 0 || z < 0) return null;
    const cost = new Float32Array(part.length).fill(Infinity), prev = new Int32Array(part.length).fill(-1), [zx, zz] = this.at(z), heap = [[0, a]]; cost[a] = 0;
    const shut = [behind, beyond].map((q, i) => q && [q[0], q[1], s(q[2]) * (i ? 1 : -1), c(q[2]) * (i ? 1 : -1)]).filter(Boolean), bad = (k) => { const [x, y] = this.at(k); return shut.some(([u, v, p, q]) => (x - u) * p + (y - v) * q > 0.7 && Math.hypot(x - u, y - v) < BACK); };
    const push = (e) => { let i = heap.push(e) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= e[0]) break; heap[i] = heap[p]; i = p; } heap[i] = e; }, pop = () => { const top = heap[0], e = heap.pop(); if (heap.length) { let i = 0; for (;;) { let k = 2 * i + 1; if (k >= heap.length) break; if (k + 1 < heap.length && heap[k + 1][0] < heap[k][0]) k++; if (heap[k][0] >= e[0]) break; heap[i] = heap[k]; i = k; } heap[i] = e; } return top; };
    for (let i = 1; heap.length; i++) {
      if (i % 700 === 0) yield; const [, q] = pop(); if (q === z) break;
      for (const [e, w] of [[1, 1], [-1, 1], [n, 1], [-n, 1], [n + 1, 1.414], [n - 1, 1.414], [1 - n, 1.414], [-1 - n, 1.414]]) { const k = q + e; if (part[k] !== main) continue; const v = cost[q] + w * (1 + 1.5 * Math.max(0, EASY - (this.shun.length ? this.shy(...this.at(k), room[k]) : room[k]))); if (v < cost[k] - 1e-4 && !bad(k)) { cost[k] = v; prev[k] = q; const [x, y] = this.at(k); push([v + Math.hypot(x - zx, y - zz), k]); } }
    }
    if (cost[z] === Infinity) return null;
    const l = []; for (let q = z; q >= 0; q = prev[q]) l.unshift(this.at(q));
    const out = [l[0]]; for (let i = 0; i < l.length - 1;) { let j = Math.min(l.length - 1, i + 40); while (j > i + 1 && !this.clear(l[i], l[j], Math.min(EASY, this.gap(...l[i]), this.gap(...l[j])) - 0.3)) j--; out.push(l[j]); i = j; }
    return out;
  }
  trip(pts) { for (const n of [160, 80, 40]) { const t = new Trip(smooth(pts, n)); if (this.drivable(t)) return t; } return null; }
  drivable(t, from = 0, ease = 0) { for (let u = from; u <= t.L; u += 0.5) { const q = t.pose(u); if (Math.abs(q.bend) > (1 + ease) / TIGHT || !this.fits(q.x, q.z, q.ry, -ease)) return false; } return true; }
  *leaves(q, rnd) {
    const S = s(q.ry), C = c(q.ry), a = [q.x + S * AXLE, q.z + C * AXLE], out = [a[0] + S * 8, a[1] + C * 8];
    for (let i = 0, ok = 0; i < 4; i++) {
      let to; for (let k = 0; k < 20; k++) { to = this.at(this.cells[Math.floor(rnd() * this.cells.length)]); if (Math.hypot(to[0] - q.x, to[1] - q.z) > 50) break; }
      const l = yield* this.route(out, to, [...out, q.ry]); if (l && l.length > 1 && this.trip([a, out, ...l.slice(1)]) && ++ok > 1) return true; yield;
    }
    return false;
  }
  berth(q) {
    const [x, z] = this.at(q), g = this.room[q]; if (g > 3.1) return null;
    const gx = this.gap(x + 0.6, z) - this.gap(x - 0.6, z), gz = this.gap(x, z + 0.6) - this.gap(x, z - 0.6), L = Math.hypot(gx, gz); if (L < 0.8) return null;
    const ry = Math.atan2(-gz / L, gx / L), S = s(ry), C = c(ry), at = (u, w = 0) => this.gap(x + S * u + C * w, z + C * u - S * w);
    for (let u = -4; u <= 4; u += 1) if (Math.abs(at(u) - g) > 0.45) return null;
    return at(0, 3) > 3 && this.fits(x, z, ry, 0.15) && this.clear([x - S * 9, z - C * 9], [x + S * 9, z + C * 9], 1.9) ? { x, z, ry } : null;
  }
}
function smooth(p, n) {
  let l = []; for (let i = 1; i < p.length; i++) { const L = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]), k = Math.max(1, Math.round(L / 0.5)); for (let j = 0; j < k; j++) l.push([mix(p[i - 1][0], p[i][0], j / k), mix(p[i - 1][1], p[i][1], j / k)]); } l.push(p.at(-1));
  const N = l.length, w = l.map((_, i) => 0.5 * clamp((Math.min(i, N - 1 - i) - 4) / 6, 0, 1)); let x = Float64Array.from(l, (q) => q[0]), z = Float64Array.from(l, (q) => q[1]), u = x.slice(), v = z.slice();
  for (let r = 0; r < n; r++) { for (let i = 1; i < N - 1; i++) { const k = w[i]; u[i] = x[i] * (1 - k) + (x[i - 1] + x[i + 1]) * k / 2; v[i] = z[i] * (1 - k) + (z[i - 1] + z[i + 1]) * k / 2; } [x, u, z, v] = [u, x, v, z]; }
  return l.map((_, i) => [x[i], z[i]]);
}
class Trip {
  constructor(p) { this.p = p; this.len = [0]; for (let i = 1; i < p.length; i++) this.len.push(this.len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); this.L = this.len.at(-1); }
  at(u) { const { p, len } = this, n = len.length; let a = 0, b = n - 1; while (b - a > 1) { const m = (a + b) >> 1; if (len[m] <= u) a = m; else b = m; } const k = clamp((u - len[a]) / (len[b] - len[a] || 1), 0, 1); return [mix(p[a][0], p[b][0], k), mix(p[a][1], p[b][1], k)]; }
  dir(u) { const a = this.at(Math.max(0, Math.min(this.L - 0.5, u - 0.7))), b = this.at(Math.min(this.L, Math.max(0.5, u + 0.7))); return Math.atan2(b[0] - a[0], b[1] - a[1]); }
  pose(u) { const [x, z] = this.at(u), ry = this.dir(u), d = this.dir(u + 1.2) - this.dir(u - 1.2), bend = Math.atan2(s(d), c(d)) / 2.4; return { x: x - s(ry) * AXLE, z: z - c(ry) * AXLE, ry, bend }; }
}
