
import * as THREE from "./three-188c.min.js";
import { add, at, ball, Batch, box, cyl, MORE, rbox, root, SKINS, UB, UC } from "./map3d.js";
import { AWAY, CARTS, FINALE, lit, open, POLES, REST, ring, RX, RZ, shells, SPOTS, STAGE, stage, TABLES, within } from "./market.js";
const S = Math.sin, C = Math.cos, TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), soft = (k) => k * k * (3 - 2 * k);
const WOOD = "#8A5A38", DARK = "#2A2F3A", CREAM = "#F6E7CC", BULB = "#FFD28A", NEON = ["#FF4F8B", "#FFB52E", "#35D6C4", "#6C7BFF", "#B65CFF"], RED = "#C8402C", GREEN = "#2F6B4A";
const TOP = 5.4, HUB = 6.4, TILES = 6, TILE = 1.15, FLOOR = [0, -0.6], SPARKS = 1500;
const COME = 4.5, BACK = 8;
const own = (p) => p.phase / 20;
const SIGNS = {};
function sign(text, w, h, bg, fg) { const paint = () => { const c = document.createElement("canvas"); c.width = 512; c.height = Math.round(512 * h / w); const g = c.getContext("2d"); g.fillStyle = bg; g.fillRect(0, 0, 512, c.height); g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(14, 14, 484, c.height - 28); g.fillStyle = fg; g.font = `900 ${Math.round(c.height * 0.6)}px "Noto Sans CJK SC","Microsoft YaHei",sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 256, c.height / 2 + 6); const t = new THREE.CanvasTexture(c); t.colorSpace = "srgb"; return t; }; return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: SIGNS[text] ||= paint() })); }
function wire(g, a, b, sag, n, k) { let q = a; for (let i = 1; i <= n; i++) { const t = i / n, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 4 * sag * t * (1 - t), a[2] + (b[2] - a[2]) * t], d = new THREE.Vector3(p[0] - q[0], p[1] - q[1], p[2] - q[2]), L = d.length(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); add(g, UB, "#1B1F26", (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, 0.035, L, 0.035, { rx: e.x, ry: e.y, rz: e.z }); if (i < n) ball(g, 0.115, BULB, p[0], p[1] - 0.14, p[2], 1.15, { glow: 2 * k }); q = p; } }
function lantern(g, x, y, z, k, r = 0.34) { ball(g, r, "#E5432E", x, y, z, 0.85, { glow: 1.35 * k }); cyl(g, r * 0.45, 0.07, "#F2C14E", x, y + r * 0.76, z); cyl(g, r * 0.45, 0.07, "#F2C14E", x, y - r * 0.9, z); cyl(g, 0.03, 0.28, "#F2C14E", x, y - r * 0.9 - 0.28, z); }
function mugAt(g, x, y, z) { cyl(g, 0.12, 0.27, "#F0A92E", x, y, z, { glow: 0.95 }); cyl(g, 0.13, 0.09, "#FFF9EC", x, y + 0.27, z); box(g, 0.05, 0.17, 0.08, "#E8E2D2", x + 0.16, y + 0.05, z); }
function cart(g, c, kind, on) {
  const k = on ? 1 : 0.3;
  rbox(g, 4.4, 1.25, 1.5, WOOD, 0, 0.28, 0, 0.08); box(g, 4.7, 0.12, 1.8, CREAM, 0, 1.53, 0); for (let i = 0; i < 9; i++) box(g, 0.05, 1.05, 0.04, "#6D452A", -2 + i * 0.5, 0.38, 0.76);
  for (const x of [-1.6, 1.6]) for (const z of [-0.8, 0.8]) { const w = at(g, x, z); add(w, UC, "#23272E", 0, 0.42, 0, 0.42, 0.14, 0.42, { rx: Math.PI / 2 }); add(w, UC, "#C99A4B", 0, 0.42, 0, 0.16, 0.18, 0.16, { rx: Math.PI / 2 }); }
  for (const x of [-2.2, 2.2]) for (const z of [-0.75, 0.75]) cyl(g, 0.06, 3.1, "#D9C7A4", x, 1.5, z);
  if (on) for (let i = 0; i < 8; i++) { const x = -2.45 + i * 0.7, e = i % 2 ? CREAM : c; box(g, 0.7, 0.09, 2.9, e, x, 4.42, 0.25, { rx: 0.2 }); add(g, UB, e, x, 3.98, 1.68, 0.7, 0.42, 0.07); }
  else for (let i = 0; i < 8; i++) add(g, UC, i % 2 ? CREAM : c, -2.45 + i * 0.7, 4.42, -0.72, 0.24, 0.7, 0.24, { rz: Math.PI / 2 });
  box(g, 5.6, 0.1, 0.12, "#6D452A", 0, 4.2, -0.8);
  for (const x of [-2.55, 2.55]) lantern(g, x, 3.35, 1.55, k);
  if (!on) { rbox(g, 4.3, 0.32, 1.4, "#7C8794", 0, 1.65, 0, 0.12); return; }
  if (kind === "grill") { box(g, 2.3, 0.3, 0.8, "#30343B", -0.4, 1.65, 0.1); box(g, 2.14, 0.05, 0.64, "#FF6A2A", -0.4, 1.92, 0.1, { glow: 1.8 }); for (let i = 0; i < 8; i++) { const x = -1.35 + i * 0.27; box(g, 0.035, 0.035, 1.15, "#D9B98A", x, 2.03, 0.22); for (let j = 0; j < 3; j++) rbox(g, 0.15, 0.13, 0.17, j % 2 ? "#D98A3C" : "#8E3B22", x, 1.99, -0.12 + j * 0.2, 0.04); } for (let i = 0; i < 3; i++) cyl(g, 0.11, 0.34, ["#C8402C", "#E9B93A", "#5E8F4A"][i], 1.25 + i * 0.32, 1.65, 0.3); }
  else { rbox(g, 1.9, 0.75, 0.34, "#C99A4B", -0.3, 1.65, -0.05, 0.1); for (let i = 0; i < 4; i++) { const x = -0.97 + i * 0.45; box(g, 0.08, 0.36, 0.08, ["#C8402C", "#2F6B4A", "#23272E", "#E9B93A"][i], x, 2.4, 0.1); cyl(g, 0.045, 0.2, "#E8E2D2", x, 2.05, 0.2); } for (let i = 0; i < 3; i++) mugAt(g, 1.1 + i * 0.36, 1.65, 0.35); for (const x of [-1.5, 1.6]) { const b = at(g, x, -1.7); cyl(b, 0.55, 1.35, WOOD, 0, 0, 0); for (const y of [0.2, 1.02]) cyl(b, 0.575, 0.09, "#C99A4B", 0, y, 0); } }
}
function table(g, on) { rbox(g, 4.4, 0.13, 1.25, "#A66E42", 0, 0.94, 0, 0.05); for (const x of [-1.6, 1.6]) { box(g, 0.14, 0.94, 0.9, "#6D452A", x, 0, 0); } for (const z of [-1.25, 1.25]) { rbox(g, 4.4, 0.12, 0.62, "#A66E42", 0, 0.6, z, 0.05); for (const x of [-1.6, 1.6]) box(g, 0.14, 0.6, 0.5, "#6D452A", x, 0, z); }
  if (!on) return;
  cyl(g, 0.13, 0.3, "#FFC46B", 0, 1.07, 0, { glow: 1.9 }); for (const x of [-1.35, 1.2]) { cyl(g, 0.3, 0.04, CREAM, x, 1.07, 0.05); for (let i = 0; i < 4; i++) { box(g, 0.03, 0.03, 0.62, "#D9B98A", x - 0.15 + i * 0.1, 1.13, 0.08); rbox(g, 0.09, 0.08, 0.36, i % 2 ? "#D98A3C" : "#8E3B22", x - 0.15 + i * 0.1, 1.11, 0, 0.03); } } }
export function build(o, on) {
  const b = new Batch(), out = new THREE.Group(), f = at(root(b), o.x, o.z), k = on ? 1 : 0.3;
  add(f, new THREE.CylinderGeometry(1, 1, 1, 48), "#3A3F4C", 0, 0.02, 0, RX, 0.04, RZ);
  for (let i = 0; i < 72; i++) { const a = i / 72 * TAU; box(f, 0.1, 0.05, 0.92, "#FFB860", C(a) * RX, 0.03, S(a) * RZ, { glow: 1.5 * k, ry: Math.atan2(-S(a) * RX, C(a) * RZ) }); }
  for (let i = 0; i < TILES * TILES; i++) box(f, TILE * 0.93, 0.03, TILE * 0.93, "#4A5060", FLOOR[0] + (i % TILES - 2.5) * TILE, 0.03, FLOOR[1] + (Math.floor(i / TILES) - 2.5) * TILE);
  POLES.forEach(([x, z], i) => { cyl(f, 0.24, 0.35, DARK, x, 0, z); cyl(f, 0.085, TOP, "#4A4F5C", x, 0, z); ball(f, 0.17, BULB, x, TOP + 0.1, z, 1, { glow: 2 * k }); wire(f, [x, TOP, z], [0, HUB, FLOOR[1]], 0.75, 13, k); const q = POLES[(i + 1) % 8]; wire(f, [x, TOP, z], [q[0], TOP, q[1]], 0.6, 9, k); });
  ball(f, 0.7, "#8E97A8", 0, HUB - 1.1, FLOOR[1]);
  const d = at(f, STAGE.x, STAGE.z), { h } = STAGE;
  rbox(d, STAGE.w, h, STAGE.d, "#232836", 0, 0, 0, 0.06); rbox(d, 3.8, 1.35, 1, "#1C2030", 0, h, 0.65, 0.08); for (const x of [-0.95, 0.95]) { cyl(d, 0.42, 0.06, "#0E1016", x, 1.7, 0.6); cyl(d, 0.15, 0.08, "#F06A9B", x, 1.7, 0.6, { glow: k }); } box(d, 0.6, 0.1, 0.7, "#3B4358", 0, 1.7, 0.6);
  for (const x of [-3.4, 3.4]) for (const y of [0.35, 2.1]) { rbox(d, 1.5, 1.7, 1.2, "#15181F", x, y, 0.1, 0.08); for (const [r, e] of [[0.5, 0.55], [0.24, 1.3]]) { add(d, UC, "#39404E", x, y + e, 0.71, r, 0.05, r, { rx: Math.PI / 2 }); add(d, UC, "#0C0E12", x, y + e, 0.74, r * 0.72, 0.05, r * 0.72, { rx: Math.PI / 2 }); } }
  for (const q of CARTS) cart(at(f, q.x, q.z, q.ry), q.kind === "grill" ? RED : GREEN, q.kind, on);
  for (const q of TABLES) table(at(f, q.x, q.z, q.ry), on);
  b.build(out);
  for (const q of CARTS) {
    const [text, bg] = q.kind === "grill" ? ["SKEWERS", "#B32A1C"] : ["BEER", "#1F5A3C"], e = sign(text, 2.5, 1.05, bg, "#FFE7B0"); e.position.set(o.x + q.x + S(q.ry) * 1.3, 5.25, o.z + q.z + C(q.ry) * 1.3); e.rotation.y = q.ry; e.material.color.setScalar(on ? 1 : 0.55);
    const k = e.clone(); k.material = new THREE.MeshBasicMaterial({ color: "#3A2418" }); k.rotation.y += Math.PI; out.add(e, k);
  }
  return out;
}
export const pools = (o) => [[0, 0, 17, "255,190,120", 0.62], [-8.5, -2.6, 6, "255,150,90", 0.5], [8.5, -2.6, 6, "255,196,120", 0.5], [-6.7, 5, 5, "255,190,120", 0.35], [6.7, 5, 5, "255,190,120", 0.35]].map(([x, z, ...l]) => [o.x + x, o.z + z, ...l]);
const dot = () => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), l = g.createRadialGradient(32, 32, 0, 32, 32, 32); l.addColorStop(0, "rgba(255,255,255,1)"); l.addColorStop(0.25, "rgba(255,255,255,.75)"); l.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = l; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); };
MORE.neon = new THREE.BoxGeometry(1, 1, 1); MORE.gleam = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); MORE.spark = MORE.fume = new THREE.PlaneGeometry(1, 1);
const V = new THREE.Vector3(), W = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), M = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0), FRONT = new THREE.Vector3(0, 0, 1), N3 = new THREE.Vector3();
export class Show {
  constructor() {
    if (!SKINS.neon) { const map = dot(), light = { map, transparent: true, depthWrite: false, blending: 2 }; Object.assign(SKINS, { neon: new THREE.MeshBasicMaterial(), gleam: new THREE.MeshBasicMaterial(light), spark: new THREE.MeshBasicMaterial({ ...light, fog: false }), fume: new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, opacity: 0.22 }) }); }
    this.group = new THREE.Group(); this.group.visible = false; this.parts = [];
    const p = (mesh, n) => Array.from({ length: n }, () => { const q = { mesh, to: this.group, color: new THREE.Color("#fff"), m: new THREE.Matrix4(), off: false }; this.parts.push(q); return q; });
    this.tiles = p("neon", TILES * TILES); this.bars = p("neon", 9); this.ball = p("neon", 80); this.halo = p("gleam", 1)[0]; this.spots = p("gleam", 46); this.smoke = p("fume", 7); this.floor = [...this.parts]; this.sparks = p("spark", SPARKS); this.used = SPARKS;
  }
  set(o, t, eye, fire, near) {
    const g = this.group, put = (q, x, y, z, a, b, c, ry = 0) => q.m.compose(V.set(x, y, z), Q.setFromEuler(E.set(0, ry, 0)), W.set(a, b, c)), beat = t * 2, pulse = Math.exp(-(beat % 1) * 3.2), st = Math.floor(beat), tone = Math.floor(st / 4); g.position.set(o.x, 0, o.z); g.visible = near || !!fire.length;
    if (near !== this.near) { this.near = near; for (const q of this.floor) q.off = !near; }
    if (near) {
      this.tiles.forEach((q, i) => { const u = i % TILES, v = Math.floor(i / TILES), r = Math.max(Math.abs(u - 2.5), Math.abs(v - 2.5)) + 0.5, hit = (u + v * 2 + st) % 5 === 0 || Math.abs(r - beat % 4) < 0.6; q.color.set(NEON[(u * 2 + v + tone) % 5]).multiplyScalar(hit ? 0.5 + 0.55 * pulse : 0.13); put(q, FLOOR[0] + (u - 2.5) * TILE, 0.055, FLOOR[1] + (v - 2.5) * TILE, TILE * 0.93, 0.03, TILE * 0.93); });
      this.halo.color.set(NEON[tone % 5]).multiplyScalar(0.1 + 0.12 * pulse); put(this.halo, FLOOR[0], 0.09, FLOOR[1], 15, 1, 13);
      this.bars.forEach((q, i) => { const h = 0.18 + 0.85 * Math.abs(S(t * (5 + i * 0.7) + i * 1.9)) * (0.55 + 0.45 * pulse); q.color.set(NEON[i % 5]).multiplyScalar(0.95); put(q, -1.52 + i * 0.38, 0.48 + h / 2, STAGE.z + 1.18, 0.27, h, 0.04); });
      this.ball.forEach((q, i) => { const y = 1 - (i + 0.5) / 80 * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996 + t * 0.7; N3.set(C(a) * r, y, S(a) * r); q.color.set("#DCE6FF").multiplyScalar(0.3 + 0.7 * Math.max(0, S(a * 3 + i)) ** 2); q.m.compose(V.set(N3.x * 0.72, HUB - 1.1 + y * 0.72, FLOOR[1] + N3.z * 0.72), Q.setFromUnitVectors(FRONT, N3), W.set(0.25, 0.25, 0.08)); });
      this.spots.forEach((q, i) => { const a = i * 2.39996 + t * 0.35, r = 3 + (i * 37 % 46) / 46 * 9, x = C(a) * r * 0.98, z = S(a) * r * 0.76; q.color.set(i % 3 ? "#CFE0FF" : NEON[i % 5]).multiplyScalar(0.33); put(q, x, 0.1, z, 0.75, 1, 0.55, -a); });
    }
    Q.setFromRotationMatrix(M.lookAt(eye, V.set(o.x, 4, o.z), UP));
    if (near) this.smoke.forEach((q, i) => { const u = (t * 0.28 + i / 7) % 1; q.m.compose(V.set(-9.6 + 0.5 * S(u * 5 + i) + u * 0.9, 2.2 + u * 3.4 + 2.2 * Math.max(0, u - 0.4), -2.6 + 1.2 * u), Q, W.setScalar(S(u * Math.PI) * (0.6 + 1.7 * u))); });
    let n = 0;
    for (const b of fire) {
      if (b.e < 0) { for (let i = 0; i < 12 && n < SPARKS; i++) { const q = this.sparks[n++], w = clamp(b.e + 1 - i * 0.03); q.off = false; q.color.set("#FFD9A0").multiplyScalar((1 - i / 12) * 0.9); q.m.compose(V.set(b.x, b.y * (soft(w) * 0.35 + w * 0.65), b.z), Q, W.setScalar(0.7 * (1 - i / 16))); } continue; }
      for (let i = 0; i < 110; i++) { const y = 1 - (i + 0.5) / 110 * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996 + b.n * 7; for (let j = 0; j < 3 && n < SPARKS; j++) {
        const w = Math.max(0, b.e - j * 0.06), d = b.r * (1 - Math.exp(-w * 2.6)), q = this.sparks[n++], fade = clamp(1.15 - w / 2.1) ** 1.4 * (w > 1.1 && i % 3 === 0 ? 0.4 + 0.6 * Math.abs(S(w * 30 + i)) : 1); q.off = fade < 0.02; if (q.off) continue;
        q.color.set(i % 4 ? b.c : "#FFF3D0").multiplyScalar(fade * [1, 0.5, 0.25][j]); q.m.compose(V.set(b.x + C(a) * r * d, b.y + y * d - 1.3 * w * w, b.z + S(a) * r * d), Q, W.setScalar((j ? 0.7 : 1) * b.r * 0.115 * (0.25 + 0.75 * clamp(w * 4))));
      } }
    }
    for (let i = n; i < this.used; i++) this.sparks[i].off = true; this.used = n;
  }
}
function kit(p) {
  if (p.kit) return p.kit;
  const { rig: r } = p, l = r.elbows[1], q = (a) => { const e = r.part(l, 0, a); r.held.push(e); return e; }, on = (j, a) => { const e = r.part(j, 0, a); r.held.push(e); return e; }, G = ["cube", "#D9B98A", 0, -0.27, 0.2, 0.022, 0.022, 0.5];
  return p.kit = {
    skewer: [q(G), q(["box", "#8E3B22", 0, -0.27, 0.27, 0.1, 0.1, 0.1]), q(["box", "#D98A3C", 0, -0.27, 0.36, 0.1, 0.1, 0.1]), q(["box", "#8E3B22", 0, -0.27, 0.45, 0.1, 0.1, 0.1])],
    beer: [q(["box", "#F0A92E", 0, -0.3, 0.09, 0.17, 0.2, 0.17]), q(["box", "#FFF9EC", 0, -0.17, 0.09, 0.185, 0.08, 0.185]), q(["cube", "#E8E2D2", 0, -0.3, -0.02, 0.04, 0.14, 0.06])],
    stick: [0, 1].map((i) => on(r.elbows[i], ["neon", NEON[(Math.floor(p.phase * 53) + i * 2) % 5], 0, -0.3, 0.13, 0.05, 0.05, 0.42])),
    cans: [on(r.head, ["arc", "#F06A9B", 0, 0.1, -0.02, 0.29, 0.31, 0.22]), on(r.head, ["ball", "#F06A9B", -0.27, 0.07, -0.02, 0.07, 0.11, 0.11]), on(r.head, ["ball", "#F06A9B", 0.27, 0.07, -0.02, 0.07, 0.11, 0.11])],
  };
}
function act(p, s, t) {
  const { rig: r } = p, k = kit(p), { hip, head } = r, i0 = Math.floor(p.phase * 53), T = t * TAU, b = t * 2, bob = Math.abs(S(T)), side = S(T / 2), q = s.what; r.begin(`market ${q}`, t, false); r.reset();
  if (s.sit) { hip.position.set(0, 0.43, 0.05); for (const j of r.legs) j.rotation.x = -1.5; r.shadow.off = true; }
  const ha = Math.max(0, S(t * 0.9 + i0)) ** 6;
  if (q === "dance") { const v = i0 % 4; r.show(k.stick, i0 % 3 > 0); hip.position.y = 0.6 + 0.07 * bob;
    if (v === 0) { r.lean(0, 0.25 * side, 0.14 * side); for (const i of [0, 1]) r.arm(i, 0, 2.35 + 0.3 * side * (i ? 1 : -1), 0, 0.3); r.legs.forEach((j, i) => { j.rotation.x = -0.45 * Math.max(0, side * (i ? 1 : -1)); }); }
    if (v === 1) { const w = Math.floor(b / 2) % 2 ? 1 : -1; r.lean(0.05, 0.35 * w, -0.1 * w); r.arm(w > 0 ? 1 : 0, 0, 2.45, 0, -0.25 + 0.3 * bob); r.arm(w > 0 ? 0 : 1, 0.1, 0.95, 0, -1.55); r.legs[w > 0 ? 0 : 1].rotation.z = -0.28 * w; }
    if (v === 2) { r.lean(0.16 + 0.1 * bob, 0.4 * side, 0); for (const i of [0, 1]) r.arm(i, -1.1 + 0.6 * side * (i ? 1 : -1), 0.25, -1.1, 0); r.legs.forEach((j, i) => { j.rotation.x = 0.35 * side * (i ? 1 : -1); }); }
    if (v === 3) { r.lean(-0.06, T / 4 % TAU, 0.06 * side); for (const i of [0, 1]) r.arm(i, 0, 1.45 + 0.35 * S(T / 2 + i * 2.4), 0, 0.35 * S(T / 2 + i * 2.4 + 1)); }
    head.rotation.set(-0.12 + 0.12 * bob, 0, 0.12 * side); r.face(i0 % 3 ? "happy" : "open", "grin", "up", t); }
  if (q === "dj") { r.show(k.cans, true); r.lean(0.12 + 0.08 * bob, 0.15 * S(t * 1.3), 0); const up = Math.floor(b / 8) % 2; r.reach(0, 0.5, 1.02 + 0.03 * S(T * 2), 0.52); if (up) r.arm(1, 0, 2.5 + 0.2 * side, 0, 0.1); else r.reach(1, 0.5 + 0.08 * S(T), 1.02, 0.52); head.rotation.set(0.12 + 0.2 * bob, 0.2 * side, 0.08); r.face("happy", "grin", "up", t); }
  if (q === "grill") { const f = (t * 0.8) % 1, h = f > 0.7 ? S((f - 0.7) / 0.3 * Math.PI) : 0; r.show(k.skewer, true); r.lean(0.16, 0.12 * S(t), 0); r.reach(0, 0.3, 1.18, 0.55 + 0.04 * S(t * 9)); r.reach(1, 0.18 + 0.15 * S(t * 1.1), 1.22 + 0.2 * h, 0.5); head.rotation.set(0.22, 0.2 * S(t * 1.1), 0.05); r.face("open", ha > 0.4 ? "talk" : "smile", "up", t); }
  if (q === "pour") { r.show(k.beer, true); r.lean(0.1, 0, 0.04); r.reach(1, 0.1, 1.2 + 0.03 * S(t * 2), 0.55); r.reach(0, 0.12, 1.5 + 0.1 * S(t * 1.6), 0.5); head.rotation.set(0.15, -0.1, 0.08); r.face("open", "smile", "calm", t); }
  if (q === "skewer") { const c = (t * 0.32 + i0 * 0.13) % 1, m = c < 0.2 ? soft(c / 0.2) : c < 0.45 ? 1 : c < 0.6 ? 1 - soft((c - 0.45) / 0.15) : 0; r.show(k.skewer, true); r.lean(0.03, 0.12 * S(t * 0.7 + i0), 0.03); const y = hip.position.y; r.reach(1, 0.24 - 0.02 * m, y + 0.46 + 0.22 * m, 0.4 - 0.12 * m, 0.9); if (s.sit) r.reach(0, 0.22, 0.74, 0.5); else r.arm(0, 0, 0.12); head.rotation.set(0.05, m * -0.1 + (1 - m) * 0.55 * S(t * 0.5 + i0), 0.05 * S(t * 2)); r.face(ha > 0.3 ? "happy" : "open", m > 0.7 && S(t * 14) > 0 || ha > 0.4 ? "talk" : "smile", "up", t); }
  if (q === "beer") { const c = (t * 0.25 + (s.sit ? 0 : i0 * 0.17)) % 1, up = c < 0.12 ? soft(c / 0.12) : c < 0.3 ? 1 : c < 0.42 ? 1 - soft((c - 0.3) / 0.12) : 0, d = c > 0.5 && c < 0.85 ? soft(clamp(Math.min(c - 0.5, 0.85 - c) / 0.1)) : 0, y = hip.position.y; r.show(k.beer, true); r.lean(0.1 * up - 0.06 * d, 0.1 * S(t * 0.6), 0); r.reach(1, 0.24 - 0.16 * d, y + 0.42 + 0.42 * up + 0.3 * d, 0.42 + 0.08 * up - 0.06 * d, 0.9); if (s.sit) r.reach(0, 0.22, 0.74, 0.5); else r.arm(0, 0.1, 0.9, 0, -1.5); head.rotation.set(-0.08 * up - 0.22 * d, (1 - d) * 0.5 * S(t * 0.45 + i0), 0.04); r.face(d > 0.6 ? "shut" : up > 0.5 ? "happy" : "open", up > 0.5 ? "grin" : d > 0.5 ? "flat" : S(t * 9) > 0 ? "talk" : "smile", "up", t); }
  if (q === "wait") { r.lean(0.08, 0, 0.05 * S(t * 2)); r.arm(0, -0.7, -0.1, -1.0, -0.3); r.arm(1, -0.7, -0.1, -1.0, -0.3); hip.position.y = 0.62 + 0.03 * bob; head.rotation.set(0.1, 0.1 * S(t), 0.06); r.face("happy", "talk", "up", t); }
  if (q === "look") { r.arm(0, 0, 0.12); if (i0 % 2) r.arm(1, -2.4 + 0.1 * S(t * 3), 0.2, 0, 0); else r.arm(1, 0, 0.12); head.rotation.set(-0.55, 0.2 * S(t * 0.6 + i0), 0.05); r.face("happy", "grin", "up", t); }
  if (s.sit) r.plant(); r.blend(t);
}
export class Fest {
  constructor(map, who) { this.map = map; this.who = who; this.show = new Show(); this.guests = new Map(); this.slot = {}; this.on = false; this.last = 0; this.looked = 0; }
  get spot() { return this.map.P?.market || null; }
  pools() { return this.on && this.spot ? pools(this.spot) : []; }
  climb(x, z) { return stage(this.spot, x, z); }
  reset(ms = campusNow()) { for (const p of this.guests.keys()) p.party = null; this.guests.clear(); this.slot = {}; this.last = 0; this.show.group.visible = false; this.on = lit(ms); this.raise(); }
  drop() { if (this.slot.group) this.map.drop(this.slot.group); this.slot = {}; }
  raise() { const o = this.spot; if (o) this.map.show(this.slot, build(o, this.on), [o.x - RX - 1, o.z - RZ - 1, o.x + RX + 1, o.z + RZ + 1]); }
  seat(p) { const s = p.party, o = this.spot; return { x: o.x + s.x, z: o.z + s.z, ry: s.ry }; }
  top(p) { return (p.party.sit ? 3.3 : 3.75) + this.climb(p.home.x, p.home.z); }
  idle(p, now, ms) { return p.state === "done" && !p.s.agents?.length && !p.on && !p.move && !p.hit && !p.tell && !p.bed && !p.fan && !p.led && now > (p.upTill || 0) && ms / 1000 - (p.s.t || 0) > REST && this.map.by !== this.who(p.s); }
  call(p) { this.guests.delete(p); p.party = null; p.dash = BACK; }
  send(p, s, o, jump) {
    const was = p.home; p.party = s; this.guests.set(p, o); p.home = this.seat(p); p.top = this.top(p); p.mate = null; p.dash = COME;
    if (jump) this.map.sit(p); else this.map.settleIn(p, was, o);
  }
  step(now, still = false, ms = campusNow()) {
    const m = this.map, o = this.spot; if (!o || !m.came) return "";
    const snap = still || !this.last || now - this.last > 5000; this.last = now;
    if (snap || now - this.looked > 900) {
      this.looked = now; const on = lit(ms), go = open(ms), over = ms % 36e5 / 1000; if (on !== this.on) { this.on = on; this.raise(); m.lamps(); m.moved(); }
      const home = new Set(); for (const [p, r] of this.guests) if (![...r.crew.values()].includes(p)) this.call(p); else if (p.state !== "done" || p.s.agents?.length || !go && !p.on && (snap || !on || over > FINALE + own(p) * (AWAY - FINALE - 15))) { this.call(p); p.dash = p.state === "done" ? COME : BACK; home.add(r); }
      for (const r of home) m.seat(r);
      if (go) {
        const free = SPOTS.filter((s) => ![...this.guests.keys()].some((p) => p.party === s)), l = free.length ? [...m.rooms.values()].filter((r) => !r.r.boss).flatMap((r) => [...r.crew.values()].filter((p) => !p.party && this.idle(p, now, ms)).map((p) => [own(p), p, r])).sort((a, b) => a[0] - b[0]) : [];
        for (const [, p, r] of snap ? l.slice(0, free.length) : l.slice(0, 1)) this.send(p, free.shift(), r, snap);
      }
    }
    this.fire = still || !this.on ? [] : shells(ms); const near = this.on && this.near(); if (near || this.fire.length || this.show.group.visible) this.show.set(o, still ? 0.4 : now / 1000, m.C.position, this.fire, near);
    return still ? "" : this.fire.length ? "move" : near ? (m.walk?.on || m.ppm > 8 ? "awake" : "asleep") : "";
  }
  near() { const o = this.spot, { walk: w } = this.map; return !!w?.on && within(o, w.x, w.z, 4) || !this.map.out(o) || ring(o, 1, 8).some(([x, z]) => !this.map.out({ x, z })); }
  act(p, t, you) {
    const s = p.party; if (you && !s.sit) return p.stand("hear", t);
    const up = this.fire?.length && !s.sit && !["dj", "grill", "pour"].includes(s.what); act(p, up ? { ...s, what: "look" } : s, t + p.phase * (s.what === "dance" ? 0 : 1));
  }
}
