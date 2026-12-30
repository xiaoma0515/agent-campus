
import * as THREE from "./three-188c.min.js";
import { at, Batch, box, cyl, LAWN, rbox, root } from "./map3d.js";
import { HALF as H, KERB, lot } from "./track.js";
const CREAM = "#F4EFE4", INK = "#1B1F26", PINK = "#F06A9B", STONE = "#8C8A84", UP = new THREE.Vector3(0, 1, 0);
const THEME = { Studio: ["#F2B632", "Pencil Straight"], "Lobster-Bay": ["#E2553D", "Claw Corner"], Harbor: ["#1F8A8C", "Container Bend"], Laptop: ["#EE6C93", "Keyboard Corner"], "Server-Farm": ["#4F9BE8", "Server Bend"], "": ["#8DB53C", "Vineyard Bend"] }, PLAIN = ["#C9503A", ""];
export const SEATS = 36;
const STAND = { s: -13, off: -(H + 11.5), w: 34, rows: 4, step: 0.95, deep: 1.9 };
export function standOf(lap) {
  const c = lap.at(STAND.s, STAND.off), ry = c.ry - Math.PI / 2, S = Math.sin(ry), C = Math.cos(ry), { w, rows, step, deep } = STAND;
  const to = (u, v) => ({ x: c.x + u * C + v * S, z: c.z - u * S + v * C }), from = (x, z) => [(x - c.x) * C - (z - c.z) * S, (x - c.x) * S + (z - c.z) * C], mid = (r) => -1.6 + r * deep;
  const height = (x, z) => { const [u, v] = from(x, z); if (Math.abs(u) > w / 2 + 0.6 || v > mid(rows - 1) + deep / 2 || v < -7.4) return 0; if (v < -2.55) return step * rows * Math.min(1, Math.max(0, (v + 7) / 4.2)); return step * (rows - Math.min(rows - 1, Math.max(0, Math.floor((v - mid(0)) / deep + 0.5)))); };
  const seats = Array.from({ length: SEATS }, (_, i) => { const r = i % rows, n = Math.floor(i / rows), k = (n % 2 ? -1 : 1) * Math.ceil(n / 2), u = k * 3.6 + (r % 2) * 1.2; return { ...to(u, mid(r)), ry, u, r }; });
  return { ...c, ry, to, from, height, seats, seg: [to(-w / 2 + 4.2, 0.2), to(w / 2 - 4.2, 0.2)], r: 5.2 };
}
const mouth = (ramp, lap, s, more = 0) => Math.abs(lap.step(ramp.s, s)) < ramp.wide + more;
const tight = (k) => Math.abs(k) > 1 / 48;
export function solids({ lap, ramp }) {
  const l = ramp.posts.map((q) => ({ ...q, r: 0.75 })), put = (s, off, r, top) => { const e = lap.at(s, off); l.push({ x: e.x, z: e.z, r, top }); }, g = standOf(lap);
  for (const k of [-1, 1]) put(0, k * (H + 2.2), 0.95);
  for (const [s, off] of tyres(lap, ramp)) put(s, off, 0.62, 1.32);
  l.push({ seg: [g.seg[0].x, g.seg[0].z, g.seg[1].x, g.seg[1].z], r: g.r }); return l;
}
function tyres(lap, ramp) { const l = []; for (let s = 0; s < lap.L; s += 1.3) { const k = lap.bend(s); if (tight(k) && !(k < 0 && mouth(ramp, lap, s, 2))) l.push([s, -Math.sign(k) * (H + 6.2)]); } return l; }
export function clear({ lap, ramp }, x, z, r = 4.5) {
  const [a, b, c, d] = ramp.box, q = lap.near(x, z); if (q && Math.abs(q.off) < H + r || x > a - r && x < c + r && z > b - r && z < d + r) return false;
  const g = lap.stand ||= standOf(lap), [u, v] = g.from(x, z); return Math.abs(u) > STAND.w / 2 + r || v < -7.5 - r || v > 8;
}
const colour = (c) => new THREE.Color(c);
class Strip {
  constructor() { this.v = []; this.c = []; this.i = []; }
  quad(a, b, c, d, y, q) { const n = this.v.length / 3, h = Array.isArray(y) ? y : [y, y, y, y]; [a, b, c, d].forEach(([x, z], i) => { this.v.push(x, h[i], z); this.c.push(q.r, q.g, q.b); }); this.i.push(n, n + 2, n + 1, n, n + 3, n + 2); }
  mesh() { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(this.v), 3)); g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(this.c), 3)); g.setIndex(this.i); g.computeVertexNormals(); return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, side: THREE.DoubleSide })); }
}
const words = new Map();
function board(text, w, h, bg, fg, px) {
  const key = [text, w, h, bg].join(); if (!words.has(key)) {
    const c = document.createElement("canvas"); c.width = 1024; c.height = Math.round(1024 * h / w); const g = c.getContext("2d"), f = c.height * px; g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 ${Math.round(f)}px "Noto Sans CJK SC","Microsoft YaHei",sans-serif`; g.fillText(text, 512, c.height / 2 + f * 0.06);
    const t = new THREE.CanvasTexture(c); t.colorSpace = "srgb"; t.anisotropy = 8; words.set(key, new THREE.MeshBasicMaterial({ map: t }));
  }
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), words.get(key));
}
export function buildTrack(P) {
  const { lap, ramp } = P.track, out = new THREE.Group(), road = new Strip(), Y = LAWN + 0.04, { L } = lap, q = (s, o) => { const e = lap.at(s, o); return [e.x, e.z]; };
  const lay = (s0, s1, a, b, y, c, step = 1) => { const n = Math.max(1, Math.ceil((s1 - s0) / step)), k = colour(c); for (let i = 0; i < n; i++) { const u = s0 + (s1 - s0) * i / n, v = s0 + (s1 - s0) * (i + 1) / n; road.quad(q(u, a), q(u, b), q(v, b), q(v, a), y, k); } };
  const home = lot(P), host = (s) => { const e = lap.at(s); let b = "", d = Math.hypot(Math.max(home.x - 27 - e.x, 0, e.x - home.x - 45), Math.max(home.z - 15.5 - e.z, 0, e.z - home.z - 15.5)); for (const B of P.buildings) for (const [x, z] of B.out) { const l = Math.hypot(x - e.x, z - e.z); if (l < d) { d = l; b = B.name; } } return b; };
  const own = Array.from({ length: Math.ceil(L / 4) }, (_, i) => host(i * 4)), theme = (s) => THEME[own[Math.floor(lap.wrap(s) / 4)]] || PLAIN, open = (s, o) => o > 0 && mouth(ramp, lap, s);
  for (let s = 0; s < L; s++) { const k = colour("#4A4E54"); k.offsetHSL(0, 0, 0.012 * (((s * 7919) % 13) / 13 - 0.5)); road.quad(q(s, -H), q(s, H), q(s + 1, H), q(s + 1, -H), Y, k); }
  const groove = (s) => Math.max(-3.6, Math.min(3.6, lap.bend(s) * 130)); for (let s = 0; s < L; s++) { const a = groove(s), b = groove(s + 1); road.quad(q(s, a - 2), q(s, a + 2), q(s + 1, b + 2), q(s + 1, b - 2), Y + 0.01, colour("#3D4147")); }
  for (const o of [-1, 1]) for (let s = 0; s < L; s += 2) if (!open(s + 1, o)) lay(s, Math.min(L, s + 2), o * (H - 0.42), o * (H - 0.18), Y + 0.02, "#EDEBE4", 2);
  for (let s = 0; s < L; s += 2) if (Math.abs(lap.bend(s)) > 1 / 95) for (const o of [-1, 1]) if (!open(s, o)) lay(s, s + 2, o * H, o * (H + KERB), Y + 0.05, (s / 2) % 2 ? CREAM : theme(s)[0], 1);
  for (let i = 0; i < 14; i++) for (let j = 0; j < 3; j++) lay(j * 0.9 - 1.35, j * 0.9 - 0.45, -H + i, -H + i + 1, Y + 0.03, (i + j) % 2 ? "#F4F2EC" : INK, 1);
  for (const [s, o] of [[-9, -3.2], [-9, 3.2], [-20, -3.2], [-20, 3.2]]) { lay(s + 4.3, s + 4.6, o - 1.9, o + 1.9, Y + 0.03, "#F4F2EC"); for (const k of [-1.9, 1.75]) lay(s + 1.6, s + 4.6, o + k, o + k + 0.15, Y + 0.03, "#F4F2EC"); }
  { const { l, r } = ramp, y = ([x, z]) => LAWN + 0.03 - LAWN * ramp.k(x, z) - 0.02 * ramp.k(x, z), low = LAWN - 0.05, n = l.length, c = colour(STONE), d = colour("#6F6D68"), w = colour("#EDEBE4"), mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < 6; j++) { const p = [mix(l[i], r[i], j / 6), mix(l[i], r[i], (j + 1) / 6), mix(l[i + 1], r[i + 1], (j + 1) / 6), mix(l[i + 1], r[i + 1], j / 6)]; road.quad(...p, p.map(y), c); }
      for (const [a, b] of [[l[i], l[i + 1]], [r[i], r[i + 1]]]) road.quad(a, a, b, b, [low, y(a), y(b), low], d);
      if (i > 1 && i < n - 3) for (const [e, f] of [[l, r], [r, l]]) { const p = [mix(e[i], f[i], 0.03), mix(e[i], f[i], 0.045), mix(e[i + 1], f[i + 1], 0.045), mix(e[i + 1], f[i + 1], 0.03)]; road.quad(...p, p.map((v) => y(v) + 0.02), w); }
    } }
  out.add(road.mesh());
  const b = new Batch(), g = root(b), put = (s, off, turn = 0) => { const e = lap.at(s, off); return at(g, e.x, e.z, e.ry + turn, 1, LAWN); }, hang = (m, e, x, y, z, turn = 0) => { const w = new THREE.Vector3(x, 0, z).applyAxisAngle(UP, e.ry); m.position.set(e.x + w.x, y, e.z + w.z); m.rotation.y = e.ry + turn; out.add(m); };
  const checks = (k, x, n) => { for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) for (const z of [-1, 1]) box(k, 0.75, 1, 0.04, CREAM, x + (j - 0.5) * 0.75, 0.3 + i, z * 0.76); };
  const gate = put(0, 0), e = lap.at(0);
  for (const k of [-1, 1]) { rbox(gate, 1.5, 8.6, 1.5, INK, k * (H + 2.2), 0, 0, 0.1); checks(gate, k * (H + 2.2), 8); box(gate, 2.3, 0.4, 2.3, "#8B9096", k * (H + 2.2), 0, 0); }
  rbox(gate, 2 * H + 5.9, 2.7, 1.1, INK, 0, 7.4, 0, 0.12); for (const y of [7.28, 10.1]) box(gate, 2 * H + 5.9, 0.16, 1.16, PINK, 0, y, 0); rbox(gate, 8.6, 1.5, 0.5, "#0E1115", 0, 5.7, -0.5, 0.1);
  for (const k of [0, Math.PI]) hang(board("CAMPUS RING", 13.5, 2.2, INK, "#FFFFFF", 0.78), e, 0, LAWN + 8.75, k ? -0.57 : 0.57, k);
  { const [p, n] = ramp.posts, w = Math.hypot(n.x - p.x, n.z - p.z), m = { x: (p.x + n.x) / 2, z: (p.z + n.z) / 2, ry: ramp.ry }, k = at(g, m.x, m.z, ramp.ry, 1, LAWN), top = 6.6; for (const s of [-1, 1]) { rbox(k, 1.2, top + 1.9, 1.2, INK, s * w / 2, 0, 0, 0.1); for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) for (const z of [-1, 1]) box(k, 0.6, 1, 0.04, CREAM, s * w / 2 + (j - 0.5) * 0.6, 0.3 + i, z * 0.61); }
    rbox(k, w + 2, 1.9, 0.9, INK, 0, top, 0, 0.12); for (const y of [top - 0.1, top + 1.86]) box(k, w + 2, 0.14, 0.96, PINK, 0, y, 0); hang(board("TO CAMPUS", 9, 1.5, INK, "#FFFFFF", 0.8), m, 0, LAWN + top + 0.95, 0.47); hang(board("RACE TRACK", 9, 1.5, INK, "#FFFFFF", 0.8), m, 0, LAWN + top + 0.95, -0.47, Math.PI); }
  const stand = lap.stand ||= standOf(lap); { const { w: n, rows, step, deep } = STAND, G = at(g, stand.x, stand.z, stand.ry, 1, LAWN);
    for (let r = 0; r < rows; r++) { const z = -1.6 + r * deep, y = step * (rows - r); box(G, n, y, deep, r % 2 ? "#CFC9BD" : "#DAD5CA", 0, 0, z); box(G, n - 1, 0.42, 0.55, PINK, 0, y, z - 0.62); }
    for (let i = 0; i < 8; i++) box(G, n * 0.5, step * rows * (i + 1) / 9, 0.55, i % 2 ? "#BDB7AB" : "#C9C3B7", 0, 0, -6.6 + i * 0.52);
    for (const x of [-n / 2 + 0.6, 0, n / 2 - 0.6]) cyl(G, 0.16, 8.7, "#59626B", x, 0, -3); for (let i = 0; i < 17; i++) box(G, 2, 0.12, 9.4, i % 2 ? CREAM : PINK, (i - 8) * 2, 8.6, 0.2, { rx: -0.1 }); box(G, n, 1.3, 0.14, INK, 0, 0, 5.4); }
  for (const [s, off] of tyres(lap, ramp)) { const f = put(s, off), c = theme(s)[0]; for (let j = 0; j < 3; j++) cyl(f, 0.62, 0.42, j === 1 ? c : j ? CREAM : "#23262B", 0, j * 0.44, 0); }
  const signs = [], seen = new Set(); for (let s = 30; s < L - 40; s++) {
    const [c, name] = theme(s), long = name.endsWith("Straight"), k = lap.bend(s); if (!name || seen.has(name) || (long ? Math.abs(k) > 1 / 300 : !(k > 1 / 60))) continue;
    seen.add(name); const u = s - (long ? 0 : 14), off = -(H + 4.6), t = lap.at(u, off), f = put(u, off); for (const x of [-2, 2]) cyl(f, 0.11, 3.2, "#59626B", x, 0, 0); rbox(f, 6, 2.1, 0.22, INK, 0, 2.6, 0, 0.08); hang(board(name, 5.7, 1.8, c, "#14171C", 0.66), t, 0, LAWN + 3.65, -0.13, Math.PI); signs.push({ name, s, color: c, ...lap.at(s) });
  }
  b.build(out); out.traverse((m) => { if (m.isMesh) m.castShadow = m.receiveShadow = false; }); return { group: out, signs, stand };
}
