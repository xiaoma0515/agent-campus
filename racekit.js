
import * as THREE from "./three-188c.min.js";
import { LAWN, MORE, SKINS, UB, UC } from "./map3d.js";
import { makeMine } from "./mycar.js";
const CREAM = "#F4EFE4", UP = new THREE.Vector3(0, 1, 0);
const OFF = "#3A1214", RED = "#FF2A22", BLOWN = 26;
const pill = (r, h) => { const g = new THREE.SphereGeometry(r, 14, 10), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i); a.setY(i, y + (Math.abs(y) < 1e-4 ? 0 : Math.sign(y) * h / 2)); } g.computeVertexNormals(); return g; };
const M = (color, roughness = 0.85, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
let made = null;
function kit() {
  if (made) return made; const flame = (r, h) => new THREE.CylinderGeometry(0.02, r, h, 12, 1, true).rotateX(-Math.PI / 2).translate(0, 0, -h / 2), glow = (color) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, depthWrite: false, blending: 2, side: THREE.DoubleSide }), disc = (color) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, depthWrite: false });
  return made = { crust: M("#D08F42"), cut: M("#F4DDAE"), blue: M("#2D7FF0", 0.35, 0.3), steel: M("#DCE4EC", 0.3, 0.7), white: M(CREAM, 0.7), bread: pill(0.34, 2.3).scale(1, 1, 0.8), slash: pill(0.075, 0.5), can: pill(0.46, 1.1), cap: new THREE.CylinderGeometry(0.17, 0.2, 0.42, 14), band: new THREE.CylinderGeometry(0.475, 0.475, 0.34, 18, 1, true), disc: new THREE.CylinderGeometry(1.15, 1.15, 0.03, 32), gold: disc("#FFC46B"), sky: disc("#6FB6FF"), crumb: new THREE.BoxGeometry(0.16, 0.12, 0.2), lamp: new THREE.CylinderGeometry(0.52, 0.52, 0.06, 28).rotateX(Math.PI / 2), fire: [[flame(0.34, 3.4), glow("#3E8BFF")], [flame(0.2, 2), glow("#BFE6FF")]] };
}
function loaf(k) { const g = new THREE.Group(); g.add(new THREE.Mesh(k.bread, k.crust)); for (let i = -2; i <= 2; i++) for (const z of [0.25, -0.25]) { const c = new THREE.Mesh(k.slash, k.cut); c.position.set(0, i * 0.48, z); c.rotation.z = 0.9; g.add(c); } return g; }
function bottle(k) { const g = new THREE.Group(), b = new THREE.Mesh(k.cap, k.steel); b.position.y = 1.15; g.add(new THREE.Mesh(k.can, k.blue), b, new THREE.Mesh(k.band, k.white)); return g; }
export class Toys {
  constructor(lap) {
    const k = kit(), pool = (n, f) => Array.from({ length: n }, () => { const g = f(); g.visible = false; this.group.add(g); return g; }), e = lap.at(0); this.lap = lap; this.group = new THREE.Group();
    this.lamps = Array.from({ length: 5 }, (_, i) => { const m = new THREE.Mesh(k.lamp, new THREE.MeshBasicMaterial({ color: OFF })), w = new THREE.Vector3((2 - i) * 1.62, 0, -0.78).applyAxisAngle(UP, e.ry); m.position.set(e.x + w.x, LAWN + 6.45, e.z + w.z); m.rotation.y = e.ry + Math.PI; this.group.add(m); return m; });
    this.loaves = pool(9, () => loaf(k)); this.cans = pool(9, () => bottle(k)); this.gold = pool(9, () => new THREE.Mesh(k.disc, k.gold)); this.sky = pool(9, () => new THREE.Mesh(k.disc, k.sky)); this.air = pool(4, () => loaf(k)); this.bits = pool(BLOWN * 2, () => new THREE.Mesh(k.crumb, Math.random() < 0.7 ? k.crust : k.cut)); this.jets = pool(8, () => new THREE.Group()); this.jets.forEach((g, i) => { const [a, b] = k.fire[i % 2]; g.add(new THREE.Mesh(a, b)); });
  }
  lights(n) { this.lamps.forEach((e, i) => e.material.color.set(i < n ? RED : OFF)); }
  put(e, s, off, y, rx = 0, ry = 0, rz = 0) { const a = this.lap.at(s, off); e.visible = true; e.position.set(a.x, LAWN + y, a.z); e.rotation.set(rx, a.ry + ry, rz, "YXZ"); }
  draw(t, { items = [], air = [], hits = [], boost = [] } = {}) {
    for (const l of [this.loaves, this.cans, this.gold, this.sky, this.air, this.bits, this.jets]) for (const e of l) e.visible = false;
    let a = 0, b = 0; items.forEach((q, i) => { const bread = q.kind === "loaf", n = bread ? a++ : b++, e = (bread ? this.loaves : this.cans)[n]; if (!e) return; this.put(e, q.s, q.off, 1.75 + 0.12 * Math.sin(t * 2.4 + i), 0, t * 1.8 + i, 0.32); this.put((bread ? this.gold : this.sky)[n], q.s, q.off, 0.09); });
    air.slice(0, 4).forEach((q, i) => this.put(this.air[i], q.s, q.off, q.y, Math.PI / 2, 0, q.turn));
    hits.slice(0, 2).forEach((h, j) => { for (let i = 0; i < BLOWN; i++) { const g = i * 2.4, r = (1 + i % 4) * 1.3 * h.t; this.put(this.bits[j * BLOWN + i], h.s + Math.cos(g) * r, h.off + Math.sin(g) * r, Math.max(0.1, 1.4 + (2 + i % 3) * 1.7 * h.t - 7 * h.t * h.t), h.t * 9 + i, g); } });
    boost.slice(0, 2).forEach((q, j) => { const S = Math.sin(q.ry), C = Math.cos(q.ry); for (let i = 0; i < 4; i++) { const e = this.jets[j * 4 + i], k = (i < 2 ? 1 : -1) * 0.42; e.visible = true; e.position.set(q.x - S * 3.35 + C * k, q.low + 0.72, q.z - C * 3.35 - S * k); e.rotation.set(0, q.ry, 0); e.scale.set(1, 1, 0.85 + 0.3 * Math.sin(t * 60 + i * 2)); } });
  }
}
export function makeGhost() {
  const car = makeMine(), skin = SKINS.ghost ||= new THREE.MeshBasicMaterial({ color: "#9CC2FF", transparent: true, opacity: 0.3, depthWrite: false }), base = { box: UB, cube: UB, ball: new THREE.SphereGeometry(1, 12, 8), shade: UC, band: UB };
  for (const q of car.parts) { const k = `ghost${q.mesh}`; MORE[k] ||= MORE[q.mesh] || base[q.mesh] || UB; SKINS[k] = skin; q.mesh = k; q.color = new THREE.Color("#FFFFFF"); }
  car.group.visible = false; return car;
}
